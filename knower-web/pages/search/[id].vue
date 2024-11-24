<script setup lang="ts">
import { storeToRefs } from "pinia";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { useMarkdown } from "~/composables/markdown";

import { useChatStore } from "~/stores/chat";

const route = useRoute();
const searchId = ref(route.params.id as string);

const { render } = useMarkdown();

const chatStore = useChatStore();
const { chatQuestion, messages } = storeToRefs(chatStore);

onMounted(async () => {
  try {
    if (searchId.value && chatQuestion.value) {
      await chatStore.chat(chatQuestion.value);
    }
  } catch (error) {
    console.error("Failed to load search history:", error);
  }
});
</script>

<template>
  <div class="mx-auto h-fit max-w-3xl p-4">
    <!-- 聊天消息列表 -->
    <div v-if="messages.length > 0" class="space-y-4">
      <div v-for="(message, index) in messages" :key="index" class="rounded-lg">
        <div v-if="message.role === 'user'" class="sticky top-0 text-2xl font-bold">
          {{ message.content }}
        </div>
        <div v-else v-html="render(message.content)" />
      </div>
    </div>

    <!-- 无数据状态 -->
    <div v-else class="py-12 text-center">
      未找到搜索记录
    </div>
  </div>
</template>
