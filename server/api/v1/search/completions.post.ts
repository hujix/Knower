import type { ApiResponse, CheckResult, SearchResult } from "~/server/types/model.type";
import type { ChatParams } from "~/types/chat.type";

import { createLLMProvider } from "~/server/llm";
import { usePrompt } from "~/server/prompts";
import formatMessages, { sendSSEMessage } from "~/server/utils/utils";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

const config = useRuntimeConfig();
const { getTitleGenPrompt, getCheckPrompt } = usePrompt();

const llmProvider = createLLMProvider();

// 辅助函数：发送 SSE 消息
export default defineEventHandler(async (event) => {
  const body = await readBody<ChatParams>(event);

  if (!body.query || body.query.trim().length === 0) {
    return {
      code: 400,
      message: "Bad Request: messages array cannot be empty!",
    };
  }

  const isNewConversation = !body.cid;
  body.cid = body.cid || generateId();

  setResponseHeaders(event, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  const mid = generateId();
  const parentId =
    body.messages.length > 0 ? body.messages[body.messages.length - 1].mid : body.cid;

  const writer = event.node.res;

  // 发送连接消息
  sendSSEMessage(writer, MessageType.CONNECT, {
    cid: body.cid,
    mid,
    parentId,
  });

  // 分析用户输入
  const checkResponse = await llmProvider.generate(getCheckPrompt(body.query));

  const checkResult = JSON.parse(checkResponse.content) as CheckResult;
  console.error("checkResult", JSON.stringify(checkResult, null, 4));

  // 发送意图分析结果
  sendSSEMessage(writer, MessageType.INTENT, {
    cid: body.cid,
    mid,
    parentId,
    content: JSON.stringify(checkResult.intent),
  });

  // 发送查询结果
  sendSSEMessage(writer, MessageType.QUERIES, {
    cid: body.cid,
    mid,
    parentId,
    content: JSON.stringify(checkResult.queries),
  });

  let searchResultItems: SearchResult[] = [];
  if (checkResult.queries.length > 0 || checkResult.urls.length > 0) {
    const response = (await $fetch("/api/v1/search", {
      baseURL: config.private.apiBaseUrl,
      method: "POST",
      body: {
        urls: checkResult.urls,
        queries: checkResult.queries,
      },
    })) as ApiResponse;
    if (response.code !== 200) {
      console.error(`Search error : ${JSON.stringify(response)}`);
    }
    searchResultItems = response.data;
  }

  const currentMessage = formatMessages(body.messages, checkResult.questions, searchResultItems);
  // 调用 Ollama API 进行对话
  try {
    const response = llmProvider.chat(currentMessage);

    // 处理流式响应
    for await (const res of response) {
      sendSSEMessage(writer, MessageType.CHUNK, {
        cid: body.cid,
        mid,
        parentId,
        content: res.chunk,
      });
    }

    // 发送完成消息
    sendSSEMessage(writer, MessageType.DONE, {
      cid: body.cid,
      mid,
      parentId,
    });

    writer.end();
  } catch (error) {
    console.error("Error getting chat reader:", error);
    return {
      code: 500,
      message: "Search error, please try again later",
    };
  }

  // 处理新对话的标题生成
  if (isNewConversation) {
    try {
      const titleGenResponse = await llmProvider.generate(getTitleGenPrompt(body.query));
      console.error("current title", titleGenResponse);
    } catch (error) {
      console.error("Error generating title:", error);
    }
  }
});
