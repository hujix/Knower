import type { ChatMessage, ChatParams, Conversation } from "~/types/chat.type";
import { defineStore } from "pinia";
import { useChat } from "~/composables/useChat";
import { MessageType } from "~/types/chat.type";
import generateId from "~/utils/generateId";

const { sendChatMessage, processStreamResponse } = useChat();

export const useChatStore = defineStore("chat", () => {
  const chatLoading = ref(false);
  const chatQuestion = ref("");
  const messages = ref<ChatMessage[]>([]);
  const chatHistory = ref<ChatMessage[]>([]);
  const conversation = ref<Conversation | null>(null);

  async function chat() {
    try {
      chatLoading.value = true;

      // 如果没有会话ID，先创建会话
      if (!conversation.value?.id) {
        const conversationId = await createConversation();
        conversation.value = {
          id: conversationId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          title: null,
          user_id: "", // 服务端会设置
        };
      }
      // 确保有会话ID后再继续
      if (!conversation.value?.id) {
        throw new Error("Failed to create conversation");
      }

      // 使用会话ID作为第一条消息的ID
      const messageId = messages.value.length === 0 ? conversation.value.id : generateId();

      // 获取上一条消息的ID作为parentId
      const lastMessage = messages.value[messages.value.length - 1];
      const parentId = messages.value.length > 0 ? lastMessage.id : null;

      const currentMessage = {
        id: messageId,
        question: chatQuestion.value.trim(),
        answer: "",
        parentId,
      };

      // 先添加消息到列表，以显示问题
      messages.value.push({
        id: messageId,
        conversation_id: conversation.value.id,
        question: currentMessage.question,
        answer: "",
        created_at: new Date().toISOString(),
        parent_id: parentId,
      });

      chatQuestion.value = "";

      const params: ChatParams = {
        conversationId: conversation.value.id,
        messages: [currentMessage],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const reader = await sendChatMessage(params);

      await processStreamResponse(reader, (content: string) => {
        messages.value[messages.value.length - 1].answer += content;
      });
    } catch (error) {
      console.error("Chat error:", error);
      throw error;
    } finally {
      chatLoading.value = false;
    }
  }

  function getChatContents() {
    return messages.value.map(message => ({
      question: message.question,
      answer: message.answer,
      reference: [], // 如果需要引用信息，可以从 metadata 中获取
    }));
  }

  // 修改 createConversation 函数
  async function createConversation() {
    const params: ChatParams = {
      conversationId: "",
      messages: [
        {
          id: generateId(),
          question: chatQuestion.value.trim(),
          answer: "",
          parentId: null,
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const reader = await sendChatMessage(params);

    if (!reader) {
      throw new Error("Failed to create conversation");
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done)
          break;

        const text = new TextDecoder().decode(value);
        const lines = text.split("\n").filter(line => line.trim());

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.slice(5);
            if (jsonStr === "[DONE]")
              break;

            const data = JSON.parse(jsonStr);
            if (data.type === MessageType.CREATE && data.data?.conversationId) {
              reader.releaseLock();
              return data.data.conversationId;
            }
          }
        }
      }
      throw new Error("Failed to get conversation ID");
    } catch (error) {
      reader.releaseLock();
      throw error;
    }
  }

  return {
    chatLoading,
    chatQuestion,
    messages,
    chatHistory,
    conversation,
    chat,
    getChatContents,
    createConversation,
  };
});
