<script lang="ts" setup>
import type { SearchResult } from "~/types/chat.type";

import { getDomain } from "tldts";

defineProps({
  result: {
    type: Object as () => SearchResult,
    required: true,
  },
  idx: {
    type: Number,
    required: true,
  },
});
</script>

<template>
  <NuxtLink
    :to="result.link"
    target="_blank"
    class="flex flex-col gap-2 justify-between text-muted-foreground bg-muted/50 hover:bg-muted text-sm rounded-md p-2 cursor-pointer"
  >
    <span :href="result.link" class="line-clamp-2 text-wrap text-black/80 dark:text-white/80">
      {{ idx + 1 }}. {{ result.title }}
    </span>
    <span class="line-clamp-3 text-xs text-wrap">
      {{ result.text }}
    </span>
    <div class="flex flex-row justify-between items-center">
      <div class="flex flex-row gap-2 items-center">
        <img
          :src="`https://favicon.yandex.net/favicon/${getDomain(result.link)}`"
          :alt="result.title"
          class="size-4 rounded-md"
        />
        <span>{{ getDomain(result.link) }}</span>
      </div>
      <span>
        {{ result.date.split("-")[0] }}
      </span>
    </div>
  </NuxtLink>
</template>
