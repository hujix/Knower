<script setup lang="ts">
import type { ChatMessage } from "~/types/chat.type";
import { useConversation } from "~/composables/useConversation";

const route = useRoute();
const conversationId = route.params.id as string;
const chatStore = useChatStore();
const { chatQuestion } = storeToRefs(chatStore);

// 使用 useConversation 获取会话数据
const { loading, fetchConversation } = useConversation();
const messages = ref<ChatMessage[]>([]);

// 加载会话数据
onMounted(async () => {
  try {
    const { conversation: conv, messages: msgs } = await fetchConversation(conversationId);
    if (conv) {
      chatStore.conversation = conv;
      messages.value = msgs;
    }

    // 如果有未发送的问题，立即发送
    if (conversationId && chatQuestion.value) {
      await chatStore.chat();
    }
  } catch (error) {
    console.error("Failed to load conversation:", error);
  }
});

// 监听消息变化
watch(
  () => chatStore.messages,
  (newMessages) => {
    messages.value = newMessages;
  },
  { deep: true }
);

// 格式化显示内容
const contents = computed(() => {
  return messages.value.map(msg => ({
    question: msg.question,
    answer: msg.answer,
    reference: [], // 如果需要引用信息，可以从后端获取
    loading: loading.value,
  }));
});
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col justify-between px-4 md:mx-auto md:px-0">
    <!-- 对话内容区域 -->
    <div class="flex h-full flex-col gap-8 overflow-y-auto pb-8">
      <div
        v-for="(content, index) in contents"
        :key="index"
        class="flex flex-col gap-4"
        :class="{ 'min-h-full': index === contents.length - 1 }"
      >
        <!-- 问题 -->
        <div class="col-span-3 text-2xl font-bold">
          {{ content.question }}
        </div>

        <!-- 回答区域 -->
        <div class="grid grid-cols-3 gap-4">
          <!-- 主要回答内容 -->
          <div :class="content.reference?.length ? 'col-span-2' : 'col-span-3'">
            <div v-if="content.answer && !content.loading">
              <MarkdownRender :content="content.answer" />
            </div>
            <div v-else-if="content.loading" class="flex flex-col gap-2">
              <Skeleton class="h-4 w-[250px]" />
              <Skeleton class="h-4 w-[200px]" />
              <Skeleton class="h-4 w-[280px]" />
            </div>
            <div v-else class="flex flex-col gap-2">
              {{ $t("chat.blankAnswer") }}
            </div>
          </div>

          <!-- 引用信息侧边栏 -->
          <ScrollArea
            v-if="content.reference?.length"
            class="col-span-1 max-h-80 rounded-lg bg-muted p-4"
          >
            <div class="flex flex-col gap-4">
              <div
                v-for="(ref, refIndex) in content.reference"
                :key="refIndex"
                class="flex flex-col gap-1"
              >
                <a
                  href="ref.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-sm font-medium hover:underline"
                >
                  {{ ref }}
                </a>
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>

    <!-- 输入框 -->
    <div class="sticky bottom-4 w-full">
      <InputBar />
    </div>
  </div>
</template>
