<script setup lang="ts">
import { ref, watch } from "vue";

interface SearchResult {
  answer: string;
  sources: string[];
  metadata: Record<string, any>[];
  web_results: Array<{
    title?: string;
    content?: string;
    url?: string;
  }>;
}

interface Props {
  query: string;
}

const props = defineProps<Props>();

const loading = ref(false);
const answer = ref("");
const sources = ref<string[]>([]);
const metadata = ref<Record<string, any>[]>([]);
const webResults = ref<SearchResult["web_results"]>([]);
const status = ref("");

// 监听查询参数变化
watch(
  () => props.query,
  async (newQuery) => {
    if (newQuery) {
      await handleSearch(newQuery);
    }
  },
  { immediate: true }
);

async function handleSearch(query: string) {
  if (!query) {
    return;
  }

  loading.value = true;
  answer.value = "";
  sources.value = [];
  metadata.value = [];
  webResults.value = [];
  status.value = "";

  try {
    const response = await fetch("http://localhost:8000/api/search/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        top_k: 3,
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

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(5));

            switch (data.type) {
              case "status":
                status.value = data.content;
                break;

              case "sources":
                sources.value = data.content.sources;
                metadata.value = data.content.metadata;
                break;

              case "web_results":
                webResults.value = data.content;
                break;

              case "token":
                answer.value += data.content;
                break;

              case "error":
                console.error(data.content);
                status.value = `错误: ${data.content}`;
                break;

              case "done":
                status.value = "完成";
                break;
            }
          } catch (e) {
            console.error("解析消息失败:", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("搜索出错:", error);
    status.value = "搜索出错";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="w-full">
    <div v-if="loading || status" class="mt-4 text-center text-gray-600">
      <div
        v-if="loading"
        class="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"
      />
      <p>{{ status }}</p>
    </div>

    <div v-if="answer" class="mt-4">
      <div class="rounded-lg bg-white p-6 shadow-lg">
        <h3 class="mb-4 text-lg font-semibold">
          回答：
        </h3>
        <MDC :value="answer" class="prose dark:prose-invert max-w-none" />

        <div v-if="sources.length > 0" class="mt-6">
          <h4 class="text-md mb-2 font-semibold">
            参考来源：
          </h4>
          <ul class="list-disc pl-5">
            <li v-for="(source, index) in sources" :key="index" class="text-sm text-gray-600">
              <MDC :value="source" />
            </li>
          </ul>
        </div>

        <div v-if="webResults.length > 0" class="mt-6">
          <h4 class="text-md mb-2 font-semibold">
            网络搜索结果：
          </h4>
          <ul class="list-disc pl-5">
            <li v-for="(webResult, index) in webResults" :key="index" class="text-sm text-gray-600">
              <a
                v-if="webResult.url"
                :href="webResult.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-blue-600 hover:underline"
              >
                {{ webResult.title || webResult.url }}
              </a>
              <MDC v-if="webResult.content" :value="webResult.content" class="mt-1" />
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
