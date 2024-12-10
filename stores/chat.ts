import type { ChatParams, ChatResponse, Conversation, Message } from "~/types/chat.type";
import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore(
  "chat",
  () => {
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
                reference: [
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                  {
                    title: "aaaaaaaaaaaaaaaaa",
                    url: "https://www.baidu.com",
                    snippet: "aaaaaaaaaaaaaaaaa",
                    icon: "https://www.baidu.com/favicon.ico",
                  },
                ],
              });
              scrollHandler.value?.();
            }
            onCreateConversation?.(response.cid);
          }
          if (response.type === MessageType.CONTENT) {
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
      messages,
      conversations,
      registerScrollHandler,
      chat,
    };
  },
  {
    persist: piniaPluginPersistedstate.sessionStorage(),
  }
);
