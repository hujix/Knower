export interface SearchResult {
  id: string;
  query: string;
  hasResult: boolean;
  messages: Message[];
  sources: string[];
  webResults: WebResult[];
  createdAt: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  status?: string;
}

export interface WebResult {
  title?: string;
  content?: string;
  url?: string;
}

export interface CreateSearchRequest {
  query: string;
}
