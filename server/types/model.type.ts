export enum IntentType {
  QUERY = "QUERY",
  CODE = "CODE",
  EXPLANATION = "EXPLANATION",
  URL = "URL",
  CHAT = "CHAT",
}

export interface CheckResult {
  questions: string[];
  intent: {
    type: IntentType;
    description: string;
  };
  urls: string[];
  queries: string[];
}

export interface LLMConfig {
  baseUrl: string;
  apiKeys?: string[];
  generateModel: string;
  chatModel: string;
  temperature: number;
  maxTokens: number;
}

export interface GenerateResult {
  model: string;
  content: string;
  done_reason: string;
  created_at: Date;
}

export interface ChatResult {
  model: string;
  chunk: string;
  done: boolean;
  created_at: Date;
}
