import type { H3Event } from "h3";
import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";

export default defineEventHandler(async (event: H3Event) => {
  const { cid } = getRouterParams(event);
  if (!cid || cid.length === 0) {
    return {
      code: 400,
      message: "Bad Request: cid cannot be empty",
      data: null,
    };
  }

  const supabase = await serverSupabaseClient<Database>(event);

  const { data, error } = await supabase
    .from("conversations")
    .select("cid,title,uid,create_at,update_at")
    .eq("cid", cid)
    .single();

  if (data === null) {
    return {
      code: 404,
      message: "Not Found.",
      data: null,
    };
  } else if (error) {
    console.error(`Search conversation error : ${error}`);
    return {
      code: 500,
      message: "Internal Server Error.",
      data: null,
    };
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("cid,mid,query,answer,parentId,created_at")
    .eq("cid", cid);

  const user = await serverSupabaseUser(event).catch(() => null);

  if (!messages || messages.length === 0) {
    return {
      code: 200,
      message: "OK",
      data: {
        cid: data.cid,
        title: data.title,
        owner: data.uid === user?.id,
        create_at: data.create_at,
        update_at: data.update_at,
        messages: [],
      },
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
  return {
    code: 200,
    message: "OK",
    data: {
      cid: data.cid,
      title: data.title,
      owner: data.uid === user?.id,
      create_at: data.create_at,
      update_at: data.update_at,
      messages: sortedMessages,
    },
  };
});
