import type { ChatMessage, Conversation } from "~/types/chat.type";

export function useConversation() {
  const loading = ref(true);
  const user = useSupabaseUser();

  const fetchConversation = async (id: string) => {
    loading.value = true;
    try {
      if (!user.value) {
        throw new Error("User not authenticated");
      }

      const { data, error } = await useFetch<{
        conversation: Conversation | null;
        messages: ChatMessage[];
      }>(`/api/conversation/${id}`, {
        method: "GET",
      });

      if (error.value) {
        throw error.value;
      }

      return {
        conversation: data.value?.conversation || null,
        messages: data.value?.messages || [],
      };
    } catch (err) {
      console.error("Failed to fetch conversation:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    fetchConversation,
  };
}
