import type { SearchResult } from "../types/model.type";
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
        `[Source ${index + 1}]\n标题: ${result.title}\n时间：${result.date}\n内容：${result.text}\n---\n`
      );
    });

    return chatPrompt
      .replace("{{questions}}", prompts.join(""))
      .replace("{{context}}", contextParts.join("\n"));
  }

  function getCheckPrompt(question: string) {
    return checkPrompt.replace("{{question}}", question);
  }

  return {
    getSystemPrompt,
    getTitleGenPrompt,
    getChatPrompt,
    getCheckPrompt,
  };
}
