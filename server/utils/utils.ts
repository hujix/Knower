import type { ChatMessage, Message } from "@/types/chat.type";

import { usePrompt } from "../prompts";

const { getSystemPrompt } = usePrompt();

export default function formatMessages(messages: Message[], query: string): ChatMessage[] {
  const currentMessage: ChatMessage[] = [
    {
      role: "system",
      content: getSystemPrompt(),
    },
  ];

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
