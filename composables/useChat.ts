import type { ChatParams, ChatResponse } from "~/types/chat.type";

import { toast } from "vue-sonner";

export function useChat() {
  const sendChatMessage = async (params: ChatParams, signal?: AbortSignal) => {
    try {
      const { csrf, headerName } = useCsrf();
      const response = await fetch("/api/v1/search/completions", {
        method: "POST",
        headers: {
          [headerName]: csrf,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
        signal,
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Please login to continue");
        } else {
          toast.error("Something went wrong");
        }
        return;
      }

      return response.body?.getReader();
    } catch (error) {
      console.error("Error sending chat message:", error);
      throw error;
    }
  };

  const processStreamResponse = async (
    reader: ReadableStreamDefaultReader<Uint8Array> | undefined,
    onMessage: (response: ChatResponse) => void
  ) => {
    if (!reader) {
      return;
    }

    const decoder = new TextDecoder();
    let buffer = ""; // 添加缓冲区存储不完整的消息

    const processBuffer = (): string => {
      const lines = buffer.split("\n");

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || !line.startsWith("data: ")) {
          continue;
        }

        try {
          const jsonStr = line.slice(5).trim();
          onMessage(JSON.parse(jsonStr) as ChatResponse);
          // eslint-disable-next-line unused-imports/no-unused-vars
        } catch (e) {
          // JSON解析失败，将当前行及后续所有行作为新的buffer
          return lines.slice(i).join("\n");
        }
      }
      return "";
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          // 处理缓冲区中剩余的数据
          if (buffer.trim()) {
            buffer = processBuffer();
          }
          break;
        }

        // 将新数据添加到缓冲区
        const text = decoder.decode(value, { stream: true });
        buffer += text;

        // 处理buffer中的数据
        buffer = processBuffer();

        console.error("buffer", buffer);
      }
    } finally {
      reader.releaseLock();
    }
  };

  return {
    sendChatMessage,
    processStreamResponse,
  };
}
