import type { ChatParams } from "~/types/chat.type";
import { Ollama } from "ollama";
import { usePrompt } from "~/server/prompts";

import formatMessages from "~/server/utils/utils";
import { MessageType } from "~/types/chat.type";

import generateId from "~/utils/generateId";

const { getTitleGenPrompt, getCheckPrompt } = usePrompt();

const config = useRuntimeConfig();

const ollama = new Ollama({ host: config.private.llmBaseUrl });

export default defineEventHandler(async (event) => {
  const body = await readBody<ChatParams>(event);

  // const user = await serverSupabaseUser(event);
  // try {
  //   // 验证用户权限
  //   if (!body.cid && !user) {
  //     return {
  //       code: 401,
  //       message: "Unauthorized",
  //     };
  //   }

  // 验证请求体
  if (!body.query || body.query.trim().length === 0) {
    return {
      code: 400,
      message: "Bad Request: messages array cannot be empty!",
    };
  }

  let isNewConversation = false;

  // 如果有会话ID，验证会话是否存在
  if (body.cid) {
    // const client = await serverSupabaseClient<Database>(event);
    // const { data: conversation, error } = await client
    //   .from("conversations")
    //   .select()
    //   .eq("id", body.cid)
    //   .single();
    // if (error || !conversation) {
    //   return {
    //     code: 404,
    //     message: "Conversation not found",
    //   };
    // }
  } else {
    body.cid = generateId();
    isNewConversation = true;
  }

  // 设置 SSE headers
  setResponseHeaders(event, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  const mid = generateId();
  const parentId =
    body.messages.length > 0 ? body.messages[body.messages.length - 1].mid : body.cid;

  const writer = event.node.res;

  writer.write(
    `data: ${JSON.stringify({
      type: MessageType.CONNECTION,
      cid: body.cid,
      mid,
      parentId,
      created_at: new Date().toISOString(),
    })}\n\n`
  );

  const checkResponse = await ollama.generate({
    model: config.private.llmModel,
    prompt: getCheckPrompt(body.query),
  });

  const checkResult = JSON.parse(checkResponse.response) as {
    shouldSearch: string;
    queries: string[];
  };
  console.error("checkResult", checkResult);
  writer.write(
    `data: ${JSON.stringify({
      type: MessageType.QUERY,
      cid: body.cid,
      mid,
      parentId,
      created_at: new Date().toISOString(),
      content: checkResult.shouldSearch ? JSON.stringify(checkResult.queries) : "[]",
    })}\n\n`
  );

  // 调用 Ollama API
  const currentMessage = formatMessages(body.messages, body.query);

  try {
    const response = await ollama.chat({
      model: config.private.llmModel,
      messages: currentMessage,
      stream: true,
    });

    for await (const chunk of response) {
      writer.write(
        `data: ${JSON.stringify({
          type: MessageType.CONTENT,
          cid: body.cid,
          mid,
          parentId,
          created_at: chunk.created_at,
          content: chunk.message.content,
        })}\n\n`
      );
    }

    // 确保在结束时发送 DONE 消息
    writer.write(
      `data: ${JSON.stringify({
        type: MessageType.DONE,
        cid: body.cid,
        mid,
        parentId,
        created_at: new Date().toISOString(),
      })}\n\n`
    );
    writer.end();
  } catch (error) {
    console.error("Error getting chat reader:", error);
    return {
      code: 500,
      message: "Search error, please try again later",
    };
  }

  try {
    // 保存对话
    if (isNewConversation) {
      const titleGenResponse = await ollama.generate({
        model: config.private.llmModel,
        prompt: getTitleGenPrompt(body.query),
      });

      console.error("current title", titleGenResponse.response);
      // const result = await conversationOperations.create(
      //   {
      //     id: body.cid,
      //     userId: user.id,
      //     title: currentMessage.question || "New Conversation",
      //   },
      //   event
      // );
      // if (result.error) {
      //   throw new Error(`Failed to create conversation: ${result.error.message}`);
      // }
    }

    // // 保存消息
    // const messageId = currentMessage.id || generateId();
    // await conversationOperations.saveChatMessage(
    //   {
    //     id: messageId,
    //     conversationId: body.cid,
    //     question: currentMessage.question,
    //     answer: accumulatedResponse,
    //     parentId: currentMessage.parentId,
    //   },
    //   event
    // );
  } catch (error) {
    console.error("Error saving data:", error);
    throw error;
  }
});
