import type {
  ChatParams,
  ChatResponse,
  Conversation,
  Message,
  SearchResult,
} from "~/types/chat.type";
import { defineStore } from "pinia";
import { toast } from "vue-sonner";
import { parse, stringify } from "zipson";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore(
  "chat",
  () => {
    const chatLoading = ref(false);
    const conversations = ref<Record<string, Conversation>>({});
    const scrollHandler = ref<() => void>();
    const abortController = ref<AbortController | null>(null);

    const { locale } = useI18n();
    const router = useRouter();
    const localePath = useLocalePath();

    // 添加计算属性来缓存排序后的会话列表
    const sortedConversations = computed(() =>
      Object.values(conversations.value).sort((a, b) => b.update_at.localeCompare(a.update_at))
    );

    const { t } = useI18n();
    function registerScrollHandler(handler: () => void) {
      scrollHandler.value = handler;
    }

    function reset() {
      conversations.value = {};
      chatLoading.value = false;
    }

    // 辅助函数：获取当前消息
    function getCurrentMessage(cid: string) {
      const conversation = conversations.value[cid];
      if (!conversation) {
        return null;
      }
      return conversation.messages[conversation.messages.length - 1];
    }

    async function setConversations(
      sourceConversations: {
        cid: string;
        title: string;
        create_at: string;
        update_at?: string;
      }[]
    ) {
      if (sourceConversations.length === 0) {
        conversations.value = {};
        return;
      }
      conversations.value = {};
      sourceConversations.forEach((item) => {
        conversations.value[item.cid] = {
          cid: item.cid,
          title: item.title,
          create_at: item.create_at,
          update_at: item.update_at || new Date().toISOString(),
          messages: [],
        };
      });
    }

    // 辅助函数：创建新消息
    function createMessage(mid: string, query: string, parentId: string): Message {
      return {
        mid,
        query,
        answer: "",
        steps: [],
        parentId,
        searchResults: [],
      };
    }

    // 处理不同类型的响应
    const responseHandlers: Record<MessageType, (response: ChatResponse, query?: string) => void> =
      {
        [MessageType.CONNECT]: (response, query) => {
          if (!query) {
            return;
          }
          if (!conversations.value[response.cid]) {
            // 新对话
            conversations.value[response.cid] = {
              cid: response.cid,
              title: t("search.step.newChat"),
              messages: [createMessage(response.mid, query, response.cid)],
              create_at: new Date().toISOString(),
              update_at: new Date().toISOString(),
            };
          } else {
            // 已存在的对话
            conversations.value[response.cid].messages.push(
              createMessage(response.mid, query, response.parentId)
            );
            scrollHandler.value?.();
          }
        },

        [MessageType.INTENT]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.steps.push({
              type: MessageType.INTENT,
              title: t("search.step.intent"),
              content: JSON.parse(response.content).description,
            });
          }
        },

        [MessageType.QUERIES]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.steps.push({
              type: MessageType.QUERIES,
              title: t("search.step.webSearch"),
              content: JSON.parse(response.content),
            });
          }
        },

        [MessageType.ANSWER]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.steps.push({
              type: MessageType.ANSWER,
              title: t("search.step.answer"),
              content: JSON.parse(response.content),
            });
          }
        },

        [MessageType.SEARCH]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            const results = JSON.parse(response.content) as SearchResult[];
            currentMessage.steps.push({
              type: MessageType.SEARCH,
              title: t("search.step.searchResultTitle"),
              content:
                results.length > 0 ?
                    t("search.step.searchResult", { count: results.length }) :
                    t("search.step.emptySearchResult"),
            });
            currentMessage.searchResults = results;
          }
        },

        [MessageType.CHUNK]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.answer += response.content;
          }
        },

        [MessageType.ERROR]: (response) => {
          // 处理错误
          const error = response.content.toLocaleLowerCase();
          if (error.includes("query cannot be empty")) {
            toast.error(t("common.toast.inputEmpty"));
          } else if (error.includes("login required for continued conversation")) {
            toast.error(t("common.toast.loginRequired"));
            router.push(localePath("/login"));
          } else if (error.includes("no search results found")) {
            toast.error(t("common.toast.searchError"));
            router.push(localePath("/"));
          } else {
            toast.error(t("common.toast.searchError"));
          }
          chatLoading.value = false;
        },

        [MessageType.DONE]: (response) => {
          // 处理完成
          if (response.content) {
            conversations.value[response.cid].title = response.content;
          } else {
            chatLoading.value = false;
          }
        },
      };

    function abortChat() {
      console.error("abortChat");
      if (abortController.value) {
        abortController.value.abort();
        abortController.value = null;
        chatLoading.value = false;
      }
    }

    async function updateConversation(
      cid: string,
      messages: {
        cid: string;
        mid: string;
        query: string;
        answer: string;
        parentId: string;
        created_at: string;
      }[]
    ) {
      let conversation = conversations.value[cid];
      if (!conversation) {
        conversation = {
          cid,
          title: t("search.step.newChat"),
          messages: [],
          create_at: new Date().toISOString(),
          update_at: new Date().toISOString(),
        };
        conversations.value[cid] = conversation;
      }

      conversation.messages = messages.map(message => ({
        mid: message.mid,
        query: message.query,
        answer: message.answer,
        parentId: message.parentId,
        searchResults: [],
        steps: [],
      }));
      conversation.update_at = messages[messages.length - 1].created_at;
    }

    async function deleteConversation(cid: string) {
      delete conversations.value[cid];
    }

    async function chat(
      cid: string | null,
      query: string,
      onCreateConversation?: (cid: string) => void
    ) {
      console.error("chat", cid, query);
      chatLoading.value = true;

      abortController.value = new AbortController();
      try {
        const messageParams = cid ?
            conversations.value[cid].messages.map(message => ({
              mid: message.mid,
              query: message.query,
              answer: message.answer,
              parentId: message.parentId,
            })) :
            [];

        const response = await sendChatMessage(
          {
            cid,
            messages: messageParams,
            query,
            lang: locale.value,
          } as ChatParams,
          abortController.value.signal
        );

        await processStreamResponse(response, (response: ChatResponse) => {
          const handler = responseHandlers[response.type];
          handler(response, query);
          if (response.type === MessageType.CONNECT) {
            onCreateConversation?.(response.cid);
          }
          if (cid) {
            conversations.value[cid].update_at = new Date().toISOString();
          }
        });
      } catch (error: any) {
        if (error.name === "AbortError") {
          console.error("Chat aborted");
        } else {
          console.error("Chat error:", error);
        }
      } finally {
        chatLoading.value = false;
        abortController.value = null;
      }
    }

    return {
      chatLoading,
      conversations,
      scrollHandler,
      sortedConversations,
      reset,
      setConversations,
      chat,
      abortChat,
      updateConversation,
      deleteConversation,
      registerScrollHandler,
    };
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      omit: ["chatLoading", "scrollHandler", "registerScrollHandler"],
      serializer: {
        deserialize: parse,
        serialize: stringify,
      },
    },
  }
);
