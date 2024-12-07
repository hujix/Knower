import type { ChatMessage, Message } from "@/types/chat.type";

import { getPrompt } from "./prompts";

const systemPrompt = getPrompt("system");

export default function formatMessages(messages: Message[], query: string): ChatMessage[] {
  const currentMessage: ChatMessage[] = [
    {
      role: "system",
      content: systemPrompt,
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
