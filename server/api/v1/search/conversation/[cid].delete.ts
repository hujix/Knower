import type { H3Event } from "h3";
import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";

export default defineEventHandler(async (event: H3Event) => {
  const { cid } = getRouterParams(event);
  if (!cid || cid.length === 0) {
    return {
      code: 400,
      message: "Bad Request: cid cannot be empty",
    };
  }

  const user = await serverSupabaseUser(event);
  if (!user) {
    return {
      code: 401,
      message: "Unauthorized",
    };
  }

  const supabase = await serverSupabaseClient<Database>(event);
  const { error } = await supabase.from("conversations").delete().eq("cid", cid);
  if (error) {
    console.error(error);
    return {
      code: 500,
      message: "Internal Server Error",
    };
  }

  return {
    code: 200,
    message: "OK",
  };
});
