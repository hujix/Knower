import { serverSupabaseUser } from "#supabase/server";
import { conversationOperations } from "~/server/utils/supabase";

export default defineEventHandler(async (event) => {
  try {
    const user = await serverSupabaseUser(event);
    if (!user) {
      throw createError({
        statusCode: 401,
        message: "Unauthorized",
      });
    }

    const conversationId = getRouterParam(event, "id");
    if (!conversationId) {
      throw createError({
        statusCode: 400,
        message: "Conversation ID is required",
      });
    }

    // 获取会话信息
    const { data: conversations } = await conversationOperations.getUserConversations(
      user.id,
      event
    );

    // 获取会话消息
    const { data: messages } = await conversationOperations.getChatMessages(conversationId, event);

    return {
      conversation: conversations?.find(c => c.id === conversationId) || null,
      messages: messages || [],
    };
  } catch (error) {
    console.error("Error fetching conversation:", error);
    throw error;
  }
});
