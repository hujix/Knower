<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

import { useChatStore } from "~/stores/chat";

const route = useRoute();
const searchId = ref(route.params.id as string);

const chatStore = useChatStore();

const { chatLoading, chatQuestion } = storeToRefs(chatStore);

onMounted(async () => {});
</script>

<template>
  <div class="mx-auto h-fit max-w-3xl bg-slate-500">
    <h2 class="flex-1 text-2xl font-bold">
      {{ chatQuestion }}
    </h2>
    <div v-if="chatLoading" class="flex min-h-[200px] items-center justify-center">
      <div class="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
    </div>
    <div v-else-if="chatQuestion" class="mx-auto max-w-3xl">
      <SearchResult :query="chatQuestion" :search-id="searchId" />
    </div>
    <div v-else class="py-12 text-center">
      未找到搜索记录
    </div>
  </div>
</template>
