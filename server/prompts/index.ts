import type { SearchResult } from "~/types/chat.type";
import chatPrompt from "./chat.prompt";
import checkPrompt from "./check.prompt";
import systemPrompt from "./system.prompt";
import titlePrompt from "./title.prompt";

export function usePrompt() {
  function getSystemPrompt() {
    return systemPrompt;
  }

  function getTitleGenPrompt(content: string) {
    return titlePrompt.replace("{{content}}", content);
  }

  function getChatPrompt(questions: string[], searchResult: SearchResult[]) {
    const prompts: string[] = [];
    const contextParts: string[] = [];

    // 处理问题
    questions.forEach((question) => {
      prompts.push(`* ${question}\n`);
    });

    // 处理搜索结果作为上下文
    searchResult.forEach((result, index) => {
      contextParts.push(
        `[#${index + 1}#] 标题: ${result.title}\n链接：${result.link}\n时间：${result.date}\n内容：${result.text}\n---\n`
      );
    });

    return chatPrompt
      .replace("{{questions}}", prompts.join(""))
      .replace("{{context}}", contextParts.join("\n"));
  }

  function getCheckPrompt(
    messages: {
      mid: string;
      query: string;
      answer: string;
      parentId: string;
    }[],
    query: string
  ) {
    const histories: string[] = [];
    messages.forEach((item) => {
      histories.push(`问题：${item.query}\n回答：${item.answer}`);
    });

    return checkPrompt
      .replace("{{question}}", query)
      .replace("{{histories}}", histories.join("\n\n"));
  }

  return {
    getSystemPrompt,
    getTitleGenPrompt,
    getChatPrompt,
    getCheckPrompt,
  };
}
