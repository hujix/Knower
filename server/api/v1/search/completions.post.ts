import type { H3Event } from "h3";
import type { CheckResult } from "~/server/types/model.type";
import type { ApiResponse, ChatParams, SearchResult } from "~/types/chat.type";

import type { Database } from "~/types/supabase.type";
import { serverSupabaseClient, serverSupabaseUser } from "#supabase/server";
import { createLLMProvider } from "~/server/llm";
import { usePrompt } from "~/server/prompts";

import formatMessages, { sendSSEMessage } from "~/server/utils/utils";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

// 将处理函数拆分为更小的函数
async function handleSearch(queries: string[], urls: string[]): Promise<SearchResult[]> {
  const config = useRuntimeConfig();
  try {
    const response = await $fetch<ApiResponse>("/api/v1/search", {
      baseURL: config.private.apiBaseUrl,
      method: "POST",
      body: { urls, queries },
    });

    if (response.code !== 200) {
      console.error(`Search error: ${JSON.stringify(response)}`);
      return [];
    }
    return response.data;
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}

async function handleTitleGeneration(llmProvider: any, query: string) {
  const { getTitleGenPrompt } = usePrompt();
  try {
    const titleGenResponse = await llmProvider.generate(getTitleGenPrompt(query));
    return titleGenResponse.content;
  } catch (error) {
    console.error("Error generating title:", error);
  }
}

export default defineEventHandler(async (event: H3Event) => {
  const body = await readBody<ChatParams>(event);
  const llmProvider = createLLMProvider();
  const { getCheckPrompt } = usePrompt();

  // 验证输入
  if (!body.query?.trim()) {
    return {
      code: 400,
      message: "Bad Request: query cannot be empty",
    };
  }

  // 初始化会话信息
  const isNewConversation = !body.cid;
  const cid = body.cid || generateId();
  const mid = generateId();
  const parentId = body.messages.length > 0 ? body.messages[body.messages.length - 1].mid : cid;

  // 设置 SSE 响应头
  setResponseHeaders(event, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  const writer = event.node.res;

  // 发送连接消息
  sendSSEMessage(writer, MessageType.CONNECT, { cid, mid, parentId });

  try {
    // 分析用户输入
    const checkResponse = await llmProvider.generate(getCheckPrompt(body.messages, body.query));
    let checkResult: CheckResult;
    try {
      checkResult = JSON.parse(checkResponse.content) as CheckResult;
    } catch (error) {
      console.error("Error parsing check result:", error);
      const checkResultString = JSON.parse(
        checkResponse.content.match(/\{\n(.*)\n\}/s)?.[1] || "{}"
      );
      console.error("checkResultString", checkResultString);
      checkResult = JSON.parse(checkResultString) as CheckResult;
    }

    // 发送意图和查询
    sendSSEMessage(writer, MessageType.INTENT, {
      cid,
      mid,
      parentId,
      content: JSON.stringify(checkResult.intent),
    });

    sendSSEMessage(writer, MessageType.QUERIES, {
      cid,
      mid,
      parentId,
      content: JSON.stringify([...checkResult.urls, ...checkResult.queries]),
    });

    // 处理搜索
    let searchResultItems: SearchResult[] = [];

    if (checkResult.queries.length || checkResult.urls.length) {
      searchResultItems = await handleSearch(checkResult.queries, checkResult.urls);
      sendSSEMessage(writer, MessageType.SEARCH, {
        cid,
        mid,
        parentId,
        content: JSON.stringify(searchResultItems),
      });
    }

    sendSSEMessage(writer, MessageType.ANSWER, {
      cid,
      mid,
      parentId,
      content: JSON.stringify(checkResult.questions),
    });

    // 处理聊天
    const currentMessage = formatMessages(
      body.messages,
      checkResult.questions ?? [body.query],
      searchResultItems
    );
    const response = llmProvider.chat(currentMessage);

    let finalFullAnswer = "";
    for await (const res of response) {
      finalFullAnswer += res.chunk;
      sendSSEMessage(writer, MessageType.CHUNK, {
        cid,
        mid,
        parentId,
        content: res.chunk,
      });
    }

    // 发送完成消息
    sendSSEMessage(writer, MessageType.DONE, { cid, mid, parentId });

    const user = await serverSupabaseUser(event);
    if (user) {
      const supabase = await serverSupabaseClient<Database>(event);
      if (isNewConversation) {
        const title = await handleTitleGeneration(llmProvider, body.query);
        await supabase.from("conversations").insert({
          cid,
          title,
        });
      }

      await supabase.from("messages").insert({
        cid,
        mid,
        query: body.query,
        answer: finalFullAnswer,
        parentId,
      });
    }

    writer.end();
  } catch (error) {
    console.error("Error in chat completion:", error);
    return {
      code: 500,
      message: "Internal server error, please try again later",
    };
  }
});
