import type { Intent } from "../types/model.type";
import type { ChatParams, SearchResult } from "~/types/chat.type";
import chatPrompt from "./chat.prompt";
import checkPrompt from "./check.prompt";
import systemPrompt from "./system.prompt";
import titlePrompt from "./title.prompt";

export function usePrompt() {
  function getSystemPrompt() {
    return systemPrompt();
  }

  function getTitleGenPrompt(params: ChatParams, answer: string) {
    return titlePrompt(params.query, answer, params.lang);
  }

  function getChatPrompt(
    query: string,
    questions: string[],
    searchResult: SearchResult[],
    intent: Intent
  ) {
    const newQuestions: string[] = [];
    const contextParts: string[] = [];

    // 处理问题
    questions.forEach((question) => {
      newQuestions.push(`* ${question}`);
    });

    // 处理搜索结果作为上下文
    searchResult.forEach((result, index) => {
      contextParts.push(
        `[#${index + 1}#] 标题: ${result.title}\n链接：${result.link}\n时间：${result.date}\n内容：${result.text}\n---\n`
      );
    });

    return chatPrompt(query, newQuestions.join("\n"), contextParts.join("\n"), intent);
  }

  function getCheckPrompt(params: ChatParams) {
    const histories: string[] = [];
    params.messages.forEach((item) => {
      histories.push(`* ${item.query}`);
    });

    return checkPrompt(histories.join("\n"), params.query, params.lang);
  }

  return {
    getSystemPrompt,
    getTitleGenPrompt,
    getChatPrompt,
    getCheckPrompt,
  };
}
