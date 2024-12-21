export enum IntentType {
  QUERY = "QUERY",
  CODE_HELP = "CODE_HELP",
  EXPLANATION = "EXPLANATION",
  URL_ANALYSIS = "URL_ANALYSIS",
  GENERAL_CHAT = "GENERAL_CHAT",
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

export interface SearchResult {
  title: string;
  link: string;
  date: string;
  text: string;
}

export interface ApiResponse {
  code: number;
  msg: string;
  data: SearchResult[];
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
