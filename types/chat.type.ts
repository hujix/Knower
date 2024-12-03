export interface Reference {
  icon: string;
  title: string;
  url: string;
  snippet: string;
}

export interface Messages {
  id: string;
  question: string;
  answer: string;
}

export interface ChatParams {
  conversationId: string;
  messages: ChatMessageInput[];
  createdAt: Date;
  updatedAt: Date;
}

export enum MessageType {
  INIT = "init",
  CREATE = "create",
  CONTENT = "content",
  ERROR = "error",
  DONE = "done",
}

export interface ChatResponse {
  conversationId: string;
  status: "success" | "error";
  timestamp: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  title: string | null;
  user_id: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  question: string;
  answer: string;
  created_at: string;
  parent_id?: string | null;
}

export interface ChatMessageInput {
  id: string;
  question: string;
  answer: string;
  parentId?: string | null;
}
