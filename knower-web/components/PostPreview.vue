<script setup lang="ts">
import { ref } from "vue";

interface Props {
  query: string;
  answer: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: "generated", content: string): void;
}>();
const content = ref("");
const isGenerating = ref(false);
const status = ref("");

async function generatePost() {
  if (!props.query || !props.answer)
    return;

  isGenerating.value = true;
  content.value = "";
  status.value = "";

  try {
    const response = await fetch("http://localhost:8000/api/posts/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: props.query,
        answer: props.answer,
      }),
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error("无法获取响应流");
    }

    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done)
        break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(5));

            switch (data.type) {
              case "status": {
                status.value = data.content;
                break;
              }
              case "token": {
                content.value += data.content;
                break;
              }
              case "error": {
                console.error(data.content);
                status.value = `错误: ${data.content}`;
                break;
              }
              case "done": {
                status.value = "完成";
                emit("generated", content.value);
                break;
              }
            }
          } catch (e) {
            console.error("解析消息失败:", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("生成文章失败:", error);
    status.value = "生成文章失败";
  } finally {
    isGenerating.value = false;
  }
}
</script>

<template>
  <div class="w-full">
    <div v-if="isGenerating || status" class="mb-4 text-center text-gray-600">
      <div
        v-if="isGenerating"
        class="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"
      />
      <p>{{ status }}</p>
    </div>

    <div v-if="content" class="rounded-lg bg-white p-6 shadow-lg">
      <MDC :value="content" class="prose dark:prose-invert max-w-none" />
    </div>
  </div>
</template>
