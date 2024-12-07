import codePrompt from "./code.prompt";
import searchPrompt from "./search.prompt";
import summaryPrompt from "./summary.prompt";
import systemPrompt from "./system.prompt";

export const prompts = {
  system: systemPrompt,
  search: searchPrompt,
  summary: summaryPrompt,
  code: codePrompt,
} as const;

export type PromptType = keyof typeof prompts;
