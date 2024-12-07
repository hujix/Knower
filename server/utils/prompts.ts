import { prompts, type PromptType } from "../prompts";

export function getPrompt(type: PromptType, variables?: Record<string, string>): string {
  let prompt = prompts[type];

  // 替换模板变量
  if (variables) {
    Object.entries(variables).forEach(([key, value]) => {
      prompt = prompt.replace(`{{${key}}}`, value);
    });
  }

  return prompt;
}
