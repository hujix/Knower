import type { ChatParams } from "~/types/chat.type";
import { serverSupabaseUser } from "#supabase/server";
import { conversationOperations } from "~/server/utils/supabase";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

async function generateTitle(question: string, config: any) {
  try {
    const response = await fetch(`${config.ollamaHost}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.defaultModel,
        prompt: `Generate a short title (3-6 words) for this chat. Question: "${question}". Return only the title without quotes or extra text.`,
        stream: false,
      }),
    });

    if (!response.ok) {
      console.error("Title generation failed:", await response.text());
      return "New Conversation"; // 默认标题
    }

    const data = await response.json();
    const title = data.response?.trim() || "New Conversation";
    return title.length > 100 ? title.substring(0, 100) : title;
  } catch (error) {
    console.error("Error generating title:", error);
    return "New Conversation"; // 发生错误时的默认标题
  }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody<ChatParams>(event);

  const isNewConversation = !body.conversationId;

  // 验证请求体
  if (!isNewConversation && (!body.messages || body.messages.length === 0)) {
    throw createError({
      statusCode: 400,
      message: "Bad Request: messages array cannot be empty for existing conversation",
    });
  }

  const currentMessage = body.messages[body.messages.length - 1];
  if (!currentMessage || !currentMessage.question) {
    throw createError({
      statusCode: 400,
      message: "Bad Request: invalid message format",
    });
  }

  const user = await serverSupabaseUser(event);

  if (!user) {
    throw createError({
      statusCode: 401,
      message: "Unauthorized: User not logged in",
    });
  }

  // 设置 SSE headers
  setResponseHeaders(event, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
  });

  // 立即发送一个初始响应，确保连接建立
  const writer = event.node.res;
  writer.write(`data: ${JSON.stringify({ type: MessageType.INIT })}\n\n`);

  try {
    let conversationId = body.conversationId;

    if (isNewConversation) {
      conversationId = generateId();
      const currentMessage = body.messages[body.messages.length - 1];

      const result = await conversationOperations.create(
        {
          id: conversationId,
          userId: user.id,
          title: currentMessage.question || "New Conversation",
        },
        event
      );

      if (result.error) {
        throw new Error(`Failed to create conversation: ${result.error.message}`);
      }

      // 发送会话创建成功的响应
      writer.write(
        `data: ${JSON.stringify({
          type: MessageType.CREATE,
          data: {
            conversationId,
            status: "success",
            timestamp: new Date().toISOString(),
          },
        })}\n\n`
      );

      body.conversationId = conversationId;
    }

    // 验证会话是否存在
    const { data: existingConversation, error: verifyError }
      = await conversationOperations.getConversation(conversationId, event);

    if (verifyError || !existingConversation) {
      throw new Error(`Conversation not found: ${conversationId}`);
    }

    // 获取最新的消息
    const currentMessage = body.messages[body.messages.length - 1];

    // 调用 Ollama API
    const response = await fetch(`${config.ollamaHost}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.defaultModel,
        prompt: currentMessage.question,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    // 处理流式响应
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Failed to get response reader");
    }

    let accumulatedResponse = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done)
        break;

      // 解析返回的数据
      const text = new TextDecoder().decode(value);
      const lines = text.split("\n").filter(line => line.trim());

      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          accumulatedResponse += data.response;

          // 发送流式响应
          writer.write(
            `data: ${JSON.stringify({
              type: MessageType.CONTENT,
              data: {
                conversationId: body.conversationId,
                content: data.response,
              },
            })}\n\n`
          );
        } catch (e) {
          // 使用 event.node.res 写入错误日志
          event.node.res.write(
            `data: ${JSON.stringify({
              type: MessageType.CONTENT,
              data: {
                conversationId: body.conversationId,
                content: `Error parsing response: ${e}`,
              },
            })}\n\n`
          );
        }
      }
    }

    try {
      const messageId = currentMessage.id || generateId();
      await conversationOperations.saveChatMessage(
        {
          id: messageId,
          conversationId,
          question: currentMessage.question,
          answer: accumulatedResponse,
          parentId: currentMessage.parentId,
        },
        event
      );
    } catch (error) {
      console.error("Error saving message:", error);
      throw error;
    }

    // 确保在结束时发送 DONE 消息
    writer.write(`data: ${JSON.stringify({ type: MessageType.DONE })}\n\n`);
    writer.end();
  } catch (error) {
    // 发送错误响应
    writer.write(
      `data: ${JSON.stringify({
        type: MessageType.ERROR,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      })}\n\n`
    );
    writer.end();
  }
});
