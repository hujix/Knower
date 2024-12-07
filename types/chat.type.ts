export interface Reference {
  icon: string;
  title: string;
  url: string;
  snippet: string;
}

export enum MessageType {
  CONNECTION = "connection",
  CONTENT = "content",
  ERROR = "error",
  DONE = "done",
}

export interface ChatResponse {
  type: MessageType;
  cid: string;
  mid: string;
  parentId: string;
  content: string | null;
  created_at: string;
}

export interface Message {
  mid: string;
  query: string;
  answer: string;
  parentId: string;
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

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
