import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";

export default defineEventHandler(async (event) => {
  try {
    const user = await serverSupabaseUser(event).catch(() => null);
    if (user === null) {
      return {
        code: 401,
        message: "Unauthorized",
        data: null,
      };
    }

    const query = getQuery(event);
    const page = Number.parseInt(query.page as string) || 1;
    const page_size = Number.parseInt(query.page_size as string) || 10;
    const offset = (page - 1) * page_size;

    const supabase = await serverSupabaseClient<Database>(event);

    const { data, error } = await supabase
      .from("conversations")
      .select("cid,title,create_at,update_at")
      .eq("uid", user.id)
      .order("update_at", { ascending: false })
      .range(offset, offset + page_size - 1);

    if (error) {
      console.error(error.message);
      return {
        code: 500,
        message: error.message,
        data: null,
      };
    }

    return {
      code: 200,
      message: "success",
      data,
    };
  } catch (error) {
    console.error(error);
    return {
      code: 500,
      message: error instanceof Error ? error.message : "Internal Server Error",
      data: null,
    };
  }
});
