import summaryPrompt from "./summary.prompt";
import systemPrompt from "./system.prompt";
import titlePrompt from "./title.prompt";

export function usePrompt() {
  function getSystemPrompt() {
    return systemPrompt;
  }

  function getTitleGenPrompt(content: string) {
    return titlePrompt.replace("{{content}}", content);
  }

  function getSummaryPrompt(content: string) {
    return summaryPrompt.replace("{{content}}", content);
  }

  return {
    getSystemPrompt,
    getTitleGenPrompt,
    getSummaryPrompt,
  };
}
