import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";

const { sendChatMessage, processStreamResponse } = useChat();

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export const useChatStore = defineStore("chat", () => {
  const chatLoading = ref(false);
  const chatQuestion = ref("");
  const messages = ref<Message[]>([]);

  async function chat(question: string) {
    try {
      chatLoading.value = true;
      chatQuestion.value = question;

      messages.value = [
        {
          role: "user",
          content: question,
        },
        {
          role: "assistant",
          content: "",
        },
      ];

      const reader = await sendChatMessage(messages.value.slice(0, -1));

      await processStreamResponse(reader, (content: string) => {
        if (messages.value.length > 0) {
          messages.value[messages.value.length - 1].content += content;
        }
      });
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      chatLoading.value = false;
    }
  }

  return {
    chatLoading,
    chatQuestion,
    messages,
    chat,
  };
});
