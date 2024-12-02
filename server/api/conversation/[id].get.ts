import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  if (!id) {
    throw createError({
      statusCode: 400,
      message: "Missing conversation id",
    });
  }
  const client = await serverSupabaseClient<Database>(event);

  try {
    const [conversation, messages] = await Promise.all([
      client.from("conversations").select("*").eq("id", id).single(),
      client
        .from("conversation_messages")
        .select("*")
        .eq("conversation_id", id)
        .order("created_at", { ascending: true }),
    ]);

    return {
      conversation: conversation.data,
      messages: messages.data,
    };
  } catch (error) {
    throw createError({
      statusCode: 500,
      message: "Failed to fetch conversation",
    });
  }
});
