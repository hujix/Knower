import type { ChatResult, GenerateResult, LLMConfig } from "../types/model.type";
import type { ChatMessage } from "~/types/chat.type";

export abstract class LLMProvider {
  protected config: LLMConfig;
  protected abortController: AbortController | null = null;

  constructor(config: LLMConfig) {
    this.config = config;
    this.abortController = new AbortController();
  }

  abstract generate(
    prompt: string,
    max_tokens?: number,
    temperature?: number
  ): Promise<GenerateResult>;
  abstract chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown>;

  abort() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}
