export enum MessageType {
  CONNECT = "connect",
  QUERIES = "queries",
  ANSWER = "answer",
  SEARCH = "search",
  INTENT = "intent",
  CHUNK = "chunk",
  ERROR = "error",
  DONE = "done",
}

export interface ChatResponse {
  type: MessageType;
  cid: string;
  mid: string;
  parentId: string;
  content: string;
  created_at: string;
}

export interface SearchResult {
  title: string;
  link: string;
  date: string;
  text: string;
  images: string[];
}

export interface ConversationResponse {
  cid: string;
  title: string;
  messages: Message[];
  owner: boolean;
  create_at: string;
  update_at: string;
}

export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

export interface SearchStep {
  type: MessageType;
  title: string;
  content: string | string[];
}

export interface Message {
  mid: string;
  query: string;
  steps: SearchStep[];
  answer: string;
  parentId: string;
  searchResults: SearchResult[];
}

export interface Conversation {
  cid: string;
  title: string;
  // query: string;
  messages: Message[];
  create_at: string;
  update_at: string;
}

export interface ChatParams {
  cid: string | null;
  messages: {
    mid: string;
    query: string;
    answer: string;
    parentId: string;
  }[];
  query: string;
  lang: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
