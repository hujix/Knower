import type { ChatParams, ChatResponse } from "~/types/chat.type";

export function useChat() {
  const sendChatMessage = async (params: ChatParams) => {
    try {
      const response = await fetch("/api/v1/search/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.body?.getReader();
    } catch (error) {
      console.error("Error sending chat message:", error);
      throw error;
    }
  };

  const processStreamResponse = async (
    reader: ReadableStreamDefaultReader<Uint8Array> | undefined,
    onResponse: (response: ChatResponse) => void
  ) => {
    if (!reader) {
      return;
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        // 解析返回的数据
        const text = new TextDecoder().decode(value);
        const lines = text.split("\n").filter(line => line.trim());

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.slice(5).trim();
            if (jsonStr === "[DONE]") {
              break;
            }

            try {
              onResponse(JSON.parse(jsonStr) as ChatResponse);
            } catch (e) {
              console.error("Error parsing response:", e);
            }
          }
        }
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
