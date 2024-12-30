import type { ChatResponse, Conversation, Message, SearchResult } from "~/types/chat.type";
import { defineStore } from "pinia";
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

        [MessageType.ERROR]: () => {
          // 处理错误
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

    async function chat(
      cid: string | null,
      query: string,
      onCreateConversation?: (cid: string) => void
    ) {
      console.error("chat", cid, query);
      try {
        const messageParams: {
          mid: string;
          query: string;
          answer: string;
          parentId: string;
        }[] = [];
        if (cid) {
          conversations.value[cid].messages.forEach((message: Message) => {
            messageParams.push({
              mid: message.mid,
              query: message.query,
              answer: message.answer,
              parentId: message.parentId,
            });
          });
        }
        const reader = await sendChatMessage({
          cid,
          messages: messageParams,
          query,
        });
        if (!reader) {
          return;
        }
        await processStreamResponse(reader, (response: ChatResponse) => {
          const handler = responseHandlers[response.type];
          handler(response, query);
          if (response.type === MessageType.CONNECT) {
            onCreateConversation?.(response.cid);
          }
          conversations.value[response.cid].update_at = new Date().toISOString();
        });
      } catch (error) {
        console.error("Chat error:", error);
        throw error;
      }
    }

    return {
      chatLoading,
      conversations,
      reset,
      setConversations,
      registerScrollHandler,
      chat,
    };
  },
  {
    persist: {
      storage: piniaPluginPersistedstate.localStorage(),
      omit: ["chatLoading", "registerScrollHandler"],
      serializer: {
        deserialize: parse,
        serialize: stringify,
      },
    },
  }
);
