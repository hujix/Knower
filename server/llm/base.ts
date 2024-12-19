import type { ChatResult, GenerateResult, LLMConfig } from "../types/model.type";

import type { ChatMessage } from "~/types/chat.type";

export abstract class LLMProvider {
  protected config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  abstract generate(prompt: string): Promise<GenerateResult>;
  abstract chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown>;
}
