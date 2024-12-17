import type { ChatParams, ChatResponse, Conversation, Message } from "~/types/chat.type";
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

    async function chat(
      cid: string | null,
      query: string,
      onCreateConversation?: (cid: string) => void
    ) {
      console.error("chat", cid, query);
      try {
        const params: ChatParams = {
          cid,
          messages: cid ? messages.value[cid].messages : [],
          query,
        };
        const reader = await sendChatMessage(params);
        await processStreamResponse(reader, (response: ChatResponse) => {
          if (response.type === MessageType.CONNECTION) {
            if (cid === null) {
              messages.value[response.cid] = {
                query,
                messages: [
                  {
                    mid: response.mid,
                    query,
                    answer: "",
                    steps: [
                      {
                        type: MessageType.CONTENT,
                        title: "分析用户输入",
                        content: query,
                      },
                    ],
                    parentId: response.cid,
                  },
                ],
              };
            } else {
              messages.value[response.cid].messages.push({
                mid: response.mid,
                query,
                answer: "",
                parentId:
                  messages.value[response.cid].messages[
                    messages.value[response.cid].messages.length - 1
                  ].mid,
                steps: [
                  {
                    type: MessageType.CONTENT,
                    title: "分析用户输入",
                    content: query,
                  },
                ],
              });
              scrollHandler.value?.();
            }
            onCreateConversation?.(response.cid);
          } else if (response.type === MessageType.QUERY) {
            const length = messages.value[response.cid].messages.length;
            messages.value[response.cid].messages[length - 1].steps.push({
              type: MessageType.QUERY,
              title: "外部搜索",
              content: JSON.parse(response.content),
            });
          } else if (response.type === MessageType.CONTENT) {
            const length = messages.value[response.cid].messages.length;
            messages.value[response.cid].messages[length - 1].answer += response.content;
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
