import type { Database } from "./supabase.type";

export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type Message = Database["public"]["Tables"]["conversation_messages"]["Row"];

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatContent {
  question: string;
  answer: string;
  reference: {
    title: string;
    url: string;
  }[];
}
