<script setup lang="ts">
import { storeToRefs } from "pinia";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { useMarkdown } from "~/composables/markdown";

import { useChatStore } from "~/stores/chat";

const localePath = useLocalePath();

const route = useRoute();
const searchId = ref(route.params.id as string);

const { render } = useMarkdown();

const router = useRouter();

const chatStore = useChatStore();
const { chatQuestion, messages } = storeToRefs(chatStore);

const messageContainer = ref<HTMLElement | null>(null);

onMounted(async () => {
  try {
    if (searchId.value && chatQuestion.value) {
      await chatStore.chat();
    } else if (messages.value.length === 0) {
      router.push(localePath("/search"));
    }
  } catch (error) {
    console.error("Failed to load search history:", error);
  }
});
</script>

<template>
  <div class="h-fit max-w-3xl px-4 md:mx-auto">
    <div ref="messageContainer" class="mb-14 flex flex-col gap-20">
      <div v-for="(message, index) in chatStore.getChatContents()" :key="index">
        <div class="question mb-2 text-2xl font-bold">
          {{ message.question }}
        </div>
        <div v-html="render(message.answer)" />
      </div>
    </div>
    <!-- 继续对话的输入框 -->
    <div class="fixed bottom-4 left-1/2 w-full -translate-x-1/2 px-2 md:max-w-3xl">
      <InputBar text-area-class="h-12" />
    </div>
  </div>
</template>
