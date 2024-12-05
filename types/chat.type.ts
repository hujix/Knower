export interface Reference {
  icon: string;
  title: string;
  url: string;
  snippet: string;
}

export interface Messages {
  mid: string;
  question: string;
  answer: string;
}

export enum MessageType {
  CONNECTION = "connection",
  CONTENT = "content",
  ERROR = "error",
  DONE = "done",
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  message: { role: string; content: string };
  done: boolean;
}

export interface ChatResponse {
  type: MessageType;
  cid: string;
  content: string | null;
  created_at: string;
}

export interface Message {
  id: string | null;
  query: string;
  answer: string;
  parentId?: string | null;
  reference?: Reference[];
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  title: string | null;
  user_id: string;
}

export interface ChatParams {
  cid: string | null;
  messages: Message[];
  query: string;
}
