import type { ChatParams, OllamaResponse } from "~/types/chat.type";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";
import formatMessage from "~/utils/utils";

// async function generateTitle(question: string, config: any) {
//   try {
//     const response = await fetch(`${config.ollamaHost}/api/generate`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         model: config.defaultModel,
//         prompt: `Generate a short title (3-6 words) for this chat. Question: "${question}". Return only the title without quotes or extra text.`,
//       }),
//     });

//     if (!response.ok) {
//       console.error("Title generation failed:", await response.text());
//       return "New Conversation"; // 默认标题
//     }

//     const data = await response.json();
//     const title = data.response?.trim() || "New Conversation";
//     return title.length > 100 ? title.substring(0, 100) : title;
//   } catch (error) {
//     console.error("Error generating title:", error);
//     return "New Conversation"; // 发生错误时的默认标题
//   }
// }

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody<ChatParams>(event);
  const writer = event.node.res;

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

  writer.write(
    `data: ${JSON.stringify({ type: MessageType.CONNECTION, cid: body.cid, created_at: new Date().toISOString() })}\n\n`
  );

  // 调用 Ollama API
  const currentMessage = formatMessage(body.messages, body.query);

  const response = await fetch(`${config.ollamaHost}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.defaultModel,
      messages: currentMessage,
      stream: true,
    }),
  });

  if (!response.ok) {
    return {
      code: 500,
      message: "Search error",
    };
  }

  // 处理流式响应
  const reader = response.body?.getReader();
  if (!reader) {
    return {
      code: 500,
      message: "Search error",
    };
  }

  // let accumulatedResponse = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    // 解析返回的数据
    const text = new TextDecoder().decode(value);
    const lines = text.split("\n").filter(line => line.trim());

    for (const line of lines) {
      try {
        const data = JSON.parse(line) as OllamaResponse;
        // accumulatedResponse += data.response;
        // 发送流式响应

        writer.write(
          `data: ${JSON.stringify({
            type: MessageType.CONTENT,
            cid: body.cid,
            created_at: data.created_at,
            content: data.message.content,
          })}\n\n`
        );
      } catch (e) {
        // 使用 event.node.res 写入错误日志
        writer.write(
          `data: ${JSON.stringify({
            type: MessageType.CONTENT,
            cid: body.cid,
            created_at: new Date().toISOString(),
            content: `Error parsing response: ${e}`,
          })}\n\n`
        );
      }
    }
  }

  try {
    // 保存对话
    if (isNewConversation) {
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

  // 确保在结束时发送 DONE 消息
  writer.write(
    `data: ${JSON.stringify({
      type: MessageType.DONE,
      cid: body.cid,
      created_at: new Date().toISOString(),
    })}\n\n`
  );
  writer.end();
  // } catch (error) {
  //   // 发送错误响应
  //   writer.write(
  //     `data: ${JSON.stringify({
  //       type: MessageType.ERROR,
  //       error: error instanceof Error ? error.message : "Unknown error occurred",
  //     })}\n\n`
  //   );
  //   writer.end();
  // }
});
