import type { ChatResult, GenerateResult, LLMConfig } from "../../types/model.type";
import type { ChatMessage } from "~/types/chat.type";
import OpenAI from "openai";
import { LLMProvider } from "../base";

export class OpenAIProvider extends LLMProvider {
  private client: OpenAI;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new OpenAI({
      baseURL: config.baseUrl,
      apiKey: config.apiKey,
    });
  }

  async generate(prompt: string): Promise<GenerateResult> {
    const completion = await this.client.completions.create({
      model: this.config.generateModel,
      prompt,
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
    });
    return {
      model: completion.model,
      content: completion.choices[0].text || "",
      done_reason: completion.choices[0].finish_reason,
      created_at: new Date(),
    };
  }

  async *chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown> {
    const completion = await this.client.chat.completions.create({
      model: this.config.chatModel,
      messages,
      stream: true,
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
    });

    for await (const chunk of completion) {
      yield {
        model: chunk.model,
        chunk: chunk.choices[0].delta.content || "",
        done: chunk.choices[0].finish_reason === "stop",
        created_at: new Date(),
      } as ChatResult;
    }
  }
}
