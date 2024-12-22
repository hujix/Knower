import type {
  ChatParams,
  ChatResponse,
  Conversation,
  Message,
  SearchResult,
} from "~/types/chat.type";
import { defineStore } from "pinia";
import { parse, stringify } from "zipson";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore(
  "chat",
  () => {
    const chatLoading = ref(false);
    const messages = ref<Record<string, { query: string; messages: Message[] }>>({});
    const conversations = ref<Conversation[]>([]);
    const scrollHandler = ref<() => void>();

    function registerScrollHandler(handler: () => void) {
      scrollHandler.value = handler;
    }

    // 辅助函数：获取当前消息
    function getCurrentMessage(cid: string) {
      const conversation = messages.value[cid];
      if (!conversation) {
        return null;
      }
      return conversation.messages[conversation.messages.length - 1];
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
          if (!messages.value[response.cid]) {
            // 新对话
            messages.value[response.cid] = {
              query,
              messages: [createMessage(response.mid, query, response.cid)],
            };
          } else {
            // 已存在的对话
            messages.value[response.cid].messages.push(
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
              title: "用户意图",
              content: JSON.parse(response.content).description,
            });
          }
        },

        [MessageType.QUERIES]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.steps.push({
              type: MessageType.QUERIES,
              title: "外部搜索",
              content: JSON.parse(response.content),
            });
          }
        },

        [MessageType.ANSWER]: (response) => {
          const currentMessage = getCurrentMessage(response.cid);
          if (currentMessage) {
            currentMessage.steps.push({
              type: MessageType.ANSWER,
              title: "回答问题",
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
              title: "外部搜索结果",
              content:
                results.length > 0 ? `共搜索到 ${results.length} 条外部结果` : "未搜索到相关的结果",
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

        [MessageType.DONE]: () => {
          // 处理完成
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
          messages.value[cid].messages.forEach((message) => {
            messageParams.push({
              mid: message.mid,
              query: message.query,
              answer: message.answer,
              parentId: message.parentId,
            });
          });
        }
        const params: ChatParams = {
          cid,
          messages: messageParams,
          query,
        };
        const reader = await sendChatMessage(params);
        await processStreamResponse(reader, (response: ChatResponse) => {
          const handler = responseHandlers[response.type];
          if (handler) {
            handler(response, query);
            if (response.type === MessageType.CONNECT) {
              onCreateConversation?.(response.cid);
            }
          }
        });
      } catch (error) {
        console.error("Chat error:", error);
        throw error;
      }
    }

    return {
      chatLoading,
      messages,
      conversations,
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
