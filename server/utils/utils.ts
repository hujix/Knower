import type {
  ApiResponse,
  ChatMessage,
  ChatParams,
  ChatResponse,
  MessageType,
} from "@/types/chat.type";

import type { CheckResult } from "../types/model.type";
import type { SearchResult } from "~/types/chat.type";
import { usePrompt } from "../prompts";

const { getSystemPrompt, getChatPrompt } = usePrompt();

/**
 * 将历史消息和当前问题格式化为ChatMessage类型
 * @param params
 * @param checkResult
 * @param searchResult
 */
export default function formatMessages(
  params: ChatParams,
  checkResult: CheckResult,
  searchResult: SearchResult[]
): ChatMessage[] {
  const currentMessage: ChatMessage[] = [
    {
      role: "system",
      content: getSystemPrompt(),
    },
  ];

  params.messages.forEach((message) => {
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
    content: getChatPrompt(params.query, checkResult.questions, searchResult, checkResult.intent),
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
    console.error(config.private.apiBaseUrl, config.private.apiToken);
    const response = await $fetch<ApiResponse>("/api/v1/search", {
      baseURL: config.private.apiBaseUrl,
      method: "POST",
      headers: {
        Authorization: config.private.apiToken,
      },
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

export async function handleTitleGeneration(llmProvider: any, params: ChatParams, answer: string) {
  const { getTitleGenPrompt } = usePrompt();
  try {
    const titleGenResponse = await llmProvider.generate(getTitleGenPrompt(params, answer));
    const content = titleGenResponse.content;

    // Extract title content using the new format ◈->title<-◈
    const match = content.match(/◈->(.+?)<-◈/);
    if (match && match[1]) {
      return match[1].trim();
    }

    // Fallback: if no match found, return the original content
    return content.trim();
  } catch (error) {
    console.error("Error generating title:", error);
    return "Untitled";
  }
}
