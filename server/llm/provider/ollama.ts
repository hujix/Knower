import type { ChatResult, LLMConfig } from "../../types/model.type";
import type { ChatMessage } from "~/types/chat.type";
import { Ollama } from "ollama";
import { LLMProvider } from "../base";

export class OllamaProvider extends LLMProvider {
  private client: Ollama;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new Ollama({ host: config.baseUrl });
  }

  async generate(prompt: string, max_tokens?: number, temperature?: number) {
    const response = await this.client.generate({
      model: this.config.generateModel,
      prompt,
      options: {
        temperature: temperature || this.config.temperature,
        num_predict: max_tokens || this.config.maxTokens,
      },
    });

    return {
      model: response.model,
      content: response.response,
      done_reason: response.done_reason,
      created_at: response.created_at,
    };
  }

  async *chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown> {
    const response = await this.client.chat({
      model: this.config.chatModel,
      messages,
      stream: true,
      options: {
        temperature: this.config.temperature,
        num_predict: this.config.maxTokens,
      },
    });

    for await (const chunk of response) {
      yield {
        model: chunk.model,
        chunk: chunk.message.content,
        done: chunk.done,
        created_at: chunk.created_at,
      };
    }
  }
}
