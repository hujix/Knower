import type { ChatResult, GenerateResult, LLMConfig } from "../../types/model.type";
import type { ChatMessage } from "~/types/chat.type";
import OpenAI from "openai";
import { LLMProvider } from "../base";

// 添加获取随机 key 的功能
function getRandomKey(keys: string[]): string {
  if (!keys || keys.length === 0) {
    throw new Error("No OpenAI API keys available");
  }
  const randomIndex = Math.floor(Math.random() * keys.length);
  return keys[randomIndex];
}

export class OpenAIProvider extends LLMProvider {
  private client: OpenAI;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new OpenAI({
      baseURL: config.baseUrl,
      apiKey: getRandomKey(config.apiKeys || []),
    });
  }

  async generate(prompt: string): Promise<GenerateResult> {
    this.client.apiKey = getRandomKey(this.config.apiKeys || []);
    const completion = await this.client.completions.create({
      model: this.config.generateModel,
      prompt,
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens,
    });
    console.error("completion", completion);
    return {
      model: completion.model,
      content: completion.choices[0].text || "",
      done_reason: completion.choices[0].finish_reason,
      created_at: new Date(),
    };
  }

  async *chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown> {
    this.client.apiKey = getRandomKey(this.config.apiKeys || []);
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
