import type { ChatParams, ChatResponse, Conversation, Message } from "~/types/chat.type";
import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore(
  "chat",
  () => {
    const messages = ref<Record<string, { query: string; messages: Message[] }>>({});
    const conversation = ref<Conversation | null>(null);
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
                    id: generateId(),
                    query,
                    answer: "",
                  },
                ],
              };
            } else {
              messages.value[response.cid].messages.push({
                id: generateId(),
                query,
                answer: "",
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
      conversation,
      registerScrollHandler,
      chat,
    };
  },
  {
    persist: piniaPluginPersistedstate.sessionStorage(),
  }
);
