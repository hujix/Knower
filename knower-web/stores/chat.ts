import { defineStore } from "pinia";

export const useChatStore = defineStore("chat", () => {
  const chatLoading = ref(false);
  const chatQuestion = ref("");
  const messages = ref([]);

  async function chat() {}

  return { chatLoading, chatQuestion, messages, chat };
});
