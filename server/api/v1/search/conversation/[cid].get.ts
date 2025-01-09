import type { H3Event } from "h3";
import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient } from "#supabase/server";

export default defineEventHandler(async (event: H3Event) => {
  const { cid } = getRouterParams(event);
  if (!cid || cid.length === 0) {
    return {
      code: 400,
      message: "Bad Request: cid cannot be empty",
      data: [],
    };
  }

  const supabase = await serverSupabaseClient<Database>(event);
  const { data: messages, error } = await supabase
    .from("messages")
    .select("cid,mid,query,answer,parentId,created_at")
    .eq("cid", cid);

  if (error) {
    console.error(error);
    return {
      code: 500,
      message: "Internal Server Error",
      data: [],
    };
  }

  if (!messages || messages.length === 0) {
    return {
      code: 200,
      message: "OK",
      data: [],
    };
  }

  const messageMap = new Map(messages.map(msg => [msg.mid, msg]));

  const rootMessage = messages.find(msg => !msg.parentId || !messageMap.has(msg.parentId));

  if (!rootMessage) {
    return {
      code: 200,
      message: "OK",
      data: messages,
    };
  }

  const sortedMessages: Array<{
    cid: string;
    mid: string;
    query: string;
    answer: string;
    parentId: string;
    created_at: string;
  }> = [];
  let currentMessage = rootMessage;

  while (currentMessage !== undefined) {
    sortedMessages.push(currentMessage);
    const nextMessage = messages.find(msg => msg.parentId === currentMessage!.mid);
    if (!nextMessage) {
      break;
    }

    currentMessage = nextMessage;
  }
  console.error(sortedMessages);
  return {
    code: 200,
    message: "OK",
    data: sortedMessages,
  };
});
