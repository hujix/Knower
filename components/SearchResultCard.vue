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
  <HoverCard>
    <HoverCardTrigger as-child>
      <NuxtLink
        :to="result.link"
        target="_blank"
        class="flex flex-col gap-2 justify-between hover:bg-muted rounded-md border p-2 cursor-pointer"
      >
        <span :href="result.link" class="line-clamp-2 text-wrap">
          {{ idx + 1 }}. {{ result.title }}
        </span>
        <div class="flex flex-row justify-between items-center">
          <div class="flex flex-row gap-2 items-center">
            <img
              :src="`https://favicon.cccyun.cc/${result.link}`"
              alt="favicon"
              class="size-4 rounded-md"
            />
            <span class="text-muted-foreground underline">{{ getDomain(result.link) }}</span>
          </div>
          <span class="text-sm text-muted-foreground">
            {{ result.date.split("-")[0] }}
          </span>
        </div>
      </NuxtLink>
    </HoverCardTrigger>
    <HoverCardContent class="w-96">
      <div class="flex flex-col gap-2">
        <span :href="result.link" class="line-clamp-2 text-wrap font-semibold">
          {{ result.title }}
        </span>
        <p class="text-sm text-muted-foreground line-clamp-5">
          {{ result.text }}
        </p>
        <div class="flex flex-row justify-between items-center">
          <div class="flex flex-row gap-2 items-center">
            <img
              :src="`https://favicon.cccyun.cc/${result.link}`"
              :alt="`favicon-${getDomain(result.link)}`"
              class="size-4 rounded-md"
            />
            <span class="text-muted-foreground underline">{{ getDomain(result.link) }}</span>
          </div>
          <span class="text-sm text-muted-foreground">
            {{ result.date }}
          </span>
        </div>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>
