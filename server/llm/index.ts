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
    apiKeys: config.private.openaiApiKey.split(","),
    generateModel: config.private.llmGenerateModel || config.private.llmModel,
    chatModel: config.private.llmChatModel || config.private.llmModel,
    temperature: config.private.llmTemperature || 0.7,
    maxTokens: config.private.llmMaxTokens || 2000,
  } as LLMConfig;

  switch (llmType) {
    case "openai":
      return new OpenAIProvider(llmConfig);
    case "ollama":
      return new OllamaProvider(llmConfig);
    default:
      throw new Error(`Unsupported LLM provider: ${config.provider}`);
  }
}
