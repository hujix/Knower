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

  async function chat() {
    try {
      chatLoading.value = true;
      messages.value.push({
        role: "user",
        content: chatQuestion.value.trim(),
      });
      const reader = await sendChatMessage(messages.value.slice(0, -1));

      messages.value.push({
        role: "assistant",
        content: "",
      });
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

  function getChatContents() {
    const contents: { question: string; answer: string }[] = [];
    for (let i = 0; i < messages.value.length; i += 2) {
      if (messages.value[i].role === "user") {
        contents.push({
          question: messages.value[i].content,
          answer: messages.value[i + 1]?.content || "",
        });
      }
    }
    return contents;
  }

  return {
    chatLoading,
    chatQuestion,
    messages,
    chat,
    getChatContents,
  };
});
