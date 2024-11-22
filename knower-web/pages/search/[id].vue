<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const searchId = ref(route.params.id as string);
const query = ref(route.query.query as string);
const loading = ref(true);
const searchResult = ref(null);

onMounted(async () => {
  if (!query.value && searchId.value) {
    // 如果只有 search_id，尝试获取历史记录
    try {
      const response = await fetch(`http://localhost:8000/api/search/${searchId.value}`);
      if (response.ok) {
        const data = await response.json();

        if (data.has_result) {
          // 如果已有结果，直接显示
          searchResult.value = data;
        } else {
          // // 否则开始流式搜索
          // const streamResponse = await fetch(
          //   `http://localhost:8000/api/search/${searchId.value}/stream`
          // );
          // ... 处理流式响应
        }
      }
    } catch (error) {
      console.error("获取搜索记录失败:", error);
    }
  }
  loading.value = false;
});
</script>

<template>
  <div class="container mx-auto h-fit bg-blue-300">
    <div v-if="loading" class="flex min-h-[200px] items-center justify-center">
      <div class="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
    </div>
    <div v-else-if="query" class="mx-auto max-w-3xl">
      <SearchResult :query="query" :search-id="searchId" />
    </div>
    <div v-else class="py-12 text-center">未找到搜索记录</div>
  </div>
</template>
