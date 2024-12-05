import type { Message } from "@/types/chat.type";

export default function formatMessage(
  messages: Message[],
  query: string
): { role: string; content: string }[] {
  const currentMessage: { role: string; content: string }[] = [];
  messages.forEach((message) => {
    currentMessage.push({
      role: "user",
      content: message.query,
    });
    currentMessage.push({
      role: "assistant",
      content: message.answer,
    });
  });
  currentMessage.push({
    role: "user",
    content: query,
  });
  return currentMessage;
}
