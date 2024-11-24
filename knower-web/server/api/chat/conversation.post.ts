import { z } from "zod";

// 定义请求体验证schema
const messageSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string(),
    })
  ),
  model: z.string().optional(),
});

export default defineEventHandler(async (event) => {
  try {
    // 获取环境变量
    const config = useRuntimeConfig();
    const OLLAMA_HOST = config.ollamaHost;
    const DEFAULT_MODEL = config.defaultModel;

    // 设置响应头，启用流式传输
    setResponseHeaders(event, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    });

    // 验证请求体
    const body = await readBody(event);
    const validatedBody = messageSchema.parse(body);
    const model = validatedBody.model || DEFAULT_MODEL;

    // 调用Ollama API
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: validatedBody.messages,
        stream: true, // 启用流式响应
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    // 创建一个 ReadableStream
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              controller.close();
              break;
            }

            // 解析返回的数据
            const text = new TextDecoder().decode(value);
            const lines = text.split("\n").filter(line => line.trim());

            for (const line of lines) {
              try {
                const data = JSON.parse(line);
                // 发送数据
                const message = {
                  data: `${JSON.stringify({
                    message: {
                      role: "assistant",
                      content: data.message?.content || "",
                    },
                    done: data.done,
                  })}\n`,
                };
                controller.enqueue(new TextEncoder().encode(message.data));
              } catch (e) {
                console.error("Error parsing JSON:", e);
              }
            }
          }
        } catch (error) {
          controller.error(error);
        } finally {
          reader.releaseLock();
        }
      },
    });

    return sendStream(event, stream);
  } catch (error) {
    console.error("Chat API error:", error);
    throw createError({
      statusCode: 500,
      message: error instanceof Error ? error.message : "Internal server error",
    });
  }
});
