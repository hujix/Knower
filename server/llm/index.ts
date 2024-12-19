import type { LLMConfig } from "../types/model.type";
import type { LLMProvider } from "./base";
import { OllamaProvider } from "./provider/ollama";
import { OpenAIProvider } from "./provider/openai";

export function createLLMProvider(): LLMProvider {
  const config = useRuntimeConfig();
  const llmType = config.private.llmProvider || "ollama";

  const llmConfig = {
    baseUrl: config.private.llmBaseUrl,
    model: config.private.llmModel,
    apiKey: config.private.openaiApiKey,
    generateModel: config.private.llmGenerateModel || config.private.llmModel,
    chatModel: config.private.llmChatModel || config.private.llmModel,
    temperature: config.private.llmTemperature || 0.7,
    maxTokens: config.private.llmMaxTokens || 2000,
  } as LLMConfig;

  switch (llmType) {
    case "openai":
      return new OpenAIProvider(llmConfig);
    case "ollama":
    default:
      return new OllamaProvider(llmConfig);
  }
}
