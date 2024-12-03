import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient } from "#supabase/server";
// 会话相关操作
export const conversationOperations = {
  // 创建新会话
  async create(params: { id: string; userId: string; title: string }, event: any) {
    const client = await serverSupabaseClient<Database>(event);

    const { data, error } = await client
      .from("conversations")
      .insert({
        id: params.id,
        user_id: params.userId,
        title: params.title,
      })
      .select()
      .single();

    return { data, error };
  },

  // 保存对话消息
  async saveChatMessage(
    {
      id,
      conversationId,
      question,
      answer,
      parentId,
    }: {
      id: string;
      conversationId: string;
      question: string;
      answer: string;
      parentId?: string | null;
    },
    event: any
  ) {
    const client = await serverSupabaseClient<Database>(event);
    const user = await client.auth.getUser();

    if (!user.data.user) {
      throw new Error("User not authenticated");
    }

    const { data, error } = await client
      .from("chat_messages")
      .insert({
        id,
        conversation_id: conversationId,
        question,
        answer,
        parent_id: parentId,
        user_id: user.data.user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving chat message:", error);
      throw error;
    }

    return { data, error };
  },

  // 获取会话消息历史 - 优化查询
  async getChatMessages(conversationId: string, event: any) {
    const client = await serverSupabaseClient<Database>(event);

    return await client
      .from("chat_messages")
      .select(
        `
        *,
        parent:parent_id(sequence_number)
      `
      )
      .eq("conversation_id", conversationId)
      .order("sequence_number", { ascending: true });
  },

  // 获取用户的所有会话
  async getUserConversations(userId: string, event: any) {
    const client = await serverSupabaseClient<Database>(event);

    return await client
      .from("conversations")
      .select(
        `
        *,
        chat_messages:chat_messages(
          question,
          answer,
          created_at,
          sequence_number
        )
      `
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
  },

  // 获取会话信息
  async getConversation(conversationId: string, event: any) {
    const client = await serverSupabaseClient<Database>(event);

    return await client.from("conversations").select("*").eq("id", conversationId).single();
  },
};
