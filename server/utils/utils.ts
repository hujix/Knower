import type { ApiResponse, ChatMessage, ChatResponse, MessageType } from "@/types/chat.type";

import type { Intent } from "../types/model.type";
import type { SearchResult } from "~/types/chat.type";
import { usePrompt } from "../prompts";

const { getSystemPrompt, getChatPrompt } = usePrompt();

/**
 * 将历史消息和当前问题格式化为ChatMessage类型
 * @param messages 历史消息
 * @param questions 当前的问题列表
 * @returns 格式化后的message
 */
export default function formatMessages(
  messages: {
    mid: string;
    query: string;
    answer: string;
    parentId: string;
  }[],
  questions: string[],
  intent: Intent,
  searchResult: SearchResult[]
): ChatMessage[] {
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
    content: getChatPrompt(questions, searchResult, intent),
  });
  return currentMessage;
}

/**
 *    Send SSE message
 * @param writer SSE writer
 * @param type 消息类型
 * @param data 消息内容
 * @param data.cid 聊天id
 * @param data.mid 消息id
 * @param data.parentId 父消息id
 * @param data.content 消息内容
 * @param data.created_at 消息创建时间
 */
export function sendSSEMessage(
  writer: any,
  type: MessageType,
  data: {
    cid: string;
    mid: string;
    parentId: string;
    content?: string;
    created_at?: string;
  }
) {
  const message: ChatResponse = {
    type,
    cid: data.cid,
    mid: data.mid,
    parentId: data.parentId,
    content: data.content || "",
    created_at: data.created_at || new Date().toISOString(),
  };
  writer.write(`data: ${JSON.stringify(message)}\n\n`);
}

// 将处理函数拆分为更小的函数
export async function handleSearch(
  queries: string[],
  urls: string[],
  questions: string[]
): Promise<SearchResult[]> {
  const config = useRuntimeConfig();
  try {
    const response = await $fetch<ApiResponse>("/api/v1/search", {
      baseURL: config.private.apiBaseUrl,
      method: "POST",
      body: { urls, queries, questions },
    });

    if (response.code !== 200) {
      console.error(`Search error: ${JSON.stringify(response)}`);
      return [];
    }
    return response.data;
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}

export async function handleTitleGeneration(llmProvider: any, query: string) {
  const { getTitleGenPrompt } = usePrompt();
  try {
    const titleGenResponse = await llmProvider.generate(getTitleGenPrompt(query));
    return titleGenResponse.content;
  } catch (error) {
    console.error("Error generating title:", error);
  }
}
