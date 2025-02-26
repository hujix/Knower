import type { ChatResult, GenerateResult, LLMConfig } from "../../types/model.type";
import type { ChatMessage } from "~/types/chat.type";
import OpenAI from "openai";
import { LLMProvider } from "../base";

class KeyManager {
  private lastKey: string | null = null;

  getRandomKey(keys: string[]): string {
    if (!keys || keys.length === 0) {
      throw new Error("No OpenAI API keys available");
    }

    // 如果只有一个key，直接返回
    if (keys.length === 1) {
      this.lastKey = keys[0];
      return keys[0];
    }

    // 过滤掉上次使用的key
    const availableKeys = keys.filter(key => key !== this.lastKey);
    const randomIndex = Math.floor(Math.random() * availableKeys.length);
    this.lastKey = availableKeys[randomIndex];
    return availableKeys[randomIndex];
  }
}

export class OpenAIProvider extends LLMProvider {
  private client: OpenAI;
  private keyManager: KeyManager;

  constructor(config: LLMConfig) {
    super(config);
    this.keyManager = new KeyManager();
    this.client = new OpenAI({
      baseURL: config.baseUrl,
      apiKey: this.keyManager.getRandomKey(config.apiKeys || []),
    });
  }

  async generate(
    prompt: string,
    max_tokens?: number,
    temperature?: number
  ): Promise<GenerateResult> {
    this.client.apiKey = this.keyManager.getRandomKey(this.config.apiKeys || []);
    const completion = await this.client.completions.create(
      {
        model: this.config.generateModel,
        prompt,
        temperature: temperature || this.config.temperature,
        max_tokens: max_tokens || this.config.maxTokens,
      },
      {
        signal: this.abortController?.signal,
      }
    );
    return {
      model: completion.model,
      content: completion.choices[0].text || "",
      done_reason: completion.choices[0].finish_reason,
      created_at: new Date(),
    };
  }

  async *chat(messages: ChatMessage[]): AsyncGenerator<ChatResult, void, unknown> {
    this.client.apiKey = this.keyManager.getRandomKey(this.config.apiKeys || []);
    const completion = await this.client.chat.completions.create(
      {
        model: this.config.chatModel,
        messages,
        stream: true,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
      },
      {
        signal: this.abortController?.signal,
      }
    );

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
