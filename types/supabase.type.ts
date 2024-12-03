export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      conversations: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          user_id: string;
          title: string | null;
          model: string;
        };
        Insert: {
          id: string;
          created_at?: string;
          updated_at?: string;
          user_id: string;
          title?: string | null;
          model: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
          title?: string | null;
          model?: string;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          conversation_id: string;
          created_at: string;
          sequence_number: number;
          question: string;
          answer: string;
          tokens: number | null;
          model: string;
          metadata: Json;
        };
        Insert: {
          id: string;
          conversation_id: string;
          created_at?: string;
          sequence_number: number;
          question: string;
          answer: string;
          tokens?: number | null;
          model: string;
          metadata?: Json;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          created_at?: string;
          sequence_number?: number;
          question?: string;
          answer?: string;
          tokens?: number | null;
          model?: string;
          metadata?: Json;
        };
      };
    };
  };
}
