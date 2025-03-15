import type {
  ApiResponse,
  ChatMessage,
  ChatParams,
  ChatResponse,
  MessageType,
} from "@/types/chat.type";

import type { LLMProvider } from "../llm/base";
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
  query: string,
  queries: string[],
  urls: string[],
  questions: string[],
  timeLimit: number
): Promise<SearchResult[]> {
  const config = useRuntimeConfig();
  try {
    const currentQuestions = JSON.parse(JSON.stringify(questions)) as string[];
    if (!query.toLocaleLowerCase().includes("http") && query.length < 25) {
      currentQuestions.unshift(query);
    }
    const response = await $fetch<ApiResponse<SearchResult[]>>("/api/v1/search", {
      baseURL: config.private.apiBaseUrl,
      method: "POST",
      headers: {
        Authorization: config.private.apiToken,
      },
      body: { urls, queries, questions: currentQuestions.slice(0, 4), timeLimit },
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

export function handleJsonResult<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    console.error("Error parsing check result, Start match ", error);
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch (error) {
        console.error("Error parsing check result:", error);
      }
    }
  }
  return null;
}

export async function handleTitleGeneration(
  llmProvider: LLMProvider,
  params: ChatParams,
  answer: string
) {
  const { getTitleGenPrompt } = usePrompt();
  try {
    const titleGenResponse = await llmProvider.generate(getTitleGenPrompt(params, answer), 600);
    const result = handleJsonResult<{ title: string }>(titleGenResponse.content) as {
      title: string;
    };
    if (result === null) {
      console.error(`Parse title error : ${titleGenResponse}`);
      return "Untitled";
    }
    return result.title;
  } catch (error) {
    console.error("Error generating title:", error);
    return "Untitled";
  }
}
