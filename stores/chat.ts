import type { ChatParams, ChatResponse, Conversation, Message } from "~/types/chat.type";
import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore(
  "chat",
  () => {
    const messages = ref<Record<string, Message[]>>({});
    const conversation = ref<Conversation | null>(null);

    async function chat(
      cid: string | null,
      query: string,
      onCreateConversation?: (cid: string) => void
    ) {
      console.error("chat", cid, query);
      try {
        const params: ChatParams = {
          cid,
          messages: cid ? messages.value[cid] : [],
          query,
        };
        const reader = await sendChatMessage(params);
        await processStreamResponse(reader, (response: ChatResponse) => {
          if (response.type === MessageType.CONNECTION) {
            if (cid === null) {
              messages.value[response.cid] = [
                {
                  id: generateId(),
                  query,
                  answer: "",
                },
              ];
            } else {
              messages.value[response.cid].push({
                id: generateId(),
                query,
                answer: "",
              });
            }
            onCreateConversation?.(response.cid);
          }
          if (response.type === MessageType.CONTENT) {
            messages.value[response.cid][messages.value[response.cid].length - 1].answer +=
              response.content;
          }
          // messages.value[messages.value.length - 1].answer += content;
        });
      } catch (error) {
        console.error("Chat error:", error);
        throw error;
      }
    }

    return {
      messages,
      conversation,
      chat,
    };
  },
  {
    persist: piniaPluginPersistedstate.localStorage(),
  }
);
