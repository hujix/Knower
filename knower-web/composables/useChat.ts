interface StreamMessage {
  message: {
    role: "assistant";
    content: string;
  };
  done: boolean;
}

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export function useChat() {
  async function sendChatMessage(messages: Message[]) {
    const response = await fetch("/api/chat/conversation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error("No response body");
    }

    return response.body.getReader();
  }

  async function processStreamResponse(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    onMessage: (content: string) => void
  ) {
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line) as StreamMessage;
            onMessage(data.message.content);
          } catch (error) {
            console.error("Parse error:", error);
            continue;
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  return {
    sendChatMessage,
    processStreamResponse,
  };
}
