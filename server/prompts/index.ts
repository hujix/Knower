import checkPrompt from "./check.prompt";
import formatPrompt from "./format.prompt";
import systemPrompt from "./system.prompt";
import titlePrompt from "./title.prompt";

export function usePrompt() {
  function getSystemPrompt() {
    return systemPrompt;
  }

  function getTitleGenPrompt(content: string) {
    return titlePrompt.replace("{{content}}", content);
  }

  function getFormatPrompt(questions: string[]) {
    const prompts: string[] = [];
    questions.forEach((question) => {
      prompts.push(`* ${question}\n`);
    });
    return formatPrompt.replace("{{questions}}", prompts.join(""));
  }

  function getCheckPrompt(question: string) {
    return checkPrompt.replace("{{question}}", question);
  }

  return {
    getSystemPrompt,
    getTitleGenPrompt,
    getFormatPrompt,
    getCheckPrompt,
  };
}
