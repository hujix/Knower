import type { ChatMessage, Conversation, Message } from "~/types/chat.type";
import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore("chat", () => {
  const chatLoading = ref(false);
  const chatQuestion = ref("");
  const messages = ref<ChatMessage[]>([]);
  const chatHistory = ref<ChatMessage[]>([]);
  const conversation = ref<Conversation | null>(null);

  function setConversationData(conv: Conversation | null, msgs: Message[]) {
    conversation.value = conv;
    messages.value = msgs.flatMap(msg => [
      { role: "user", content: msg.question },
      { role: "assistant", content: msg.answer },
    ]);
    messages.value.push({
      role: "user",
      content: chatQuestion.value.trim(),
    });
  }

  async function chat() {
    try {
      chatLoading.value = true;
      messages.value.push({
        role: "user",
        content: chatQuestion.value.trim(),
      });
      chatQuestion.value = "";
      const reader = await sendChatMessage(messages.value);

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
    const contents: {
      question: string;
      answer: string;
      reference: { title: string; url: string }[];
    }[] = [];
    for (let i = 0; i < messages.value.length; i += 2) {
      if (messages.value[i].role === "user") {
        const data = {
          question: messages.value[i].content,
          answer: messages.value[i + 1]?.content || "",
          reference: [],
        };

        contents.push(data);
      }
    }
    return contents;
  }

  return {
    chatLoading,
    chatQuestion,
    messages,
    chatHistory,
    conversation,
    chat,
    getChatContents,
    setConversationData,
  };
});
