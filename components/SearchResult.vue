<script lang="ts" setup>
import type { Message, SearchResult } from "~/types/chat.type";
import { ChevronsUpDown, Link } from "lucide-vue-next";

import { getDomain } from "tldts";

const props = defineProps<{
  mid: string;
  results: SearchResult[];
}>();

const chatStore = useChatStore();
const route = useRoute();
const { chatLoading } = storeToRefs(chatStore);

const conversationId = route.params.id as string;

const shouldShowReferences = computed(() => {
  const conversation = chatStore.conversations[conversationId];
  const messages = conversation.messages as Message[];

  if (props.mid !== messages[messages.length - 1].mid) {
    return true;
  }
  return !chatLoading.value;
});

// 使用 Map 存储每个消息的展开状态
const openStates = ref(new Map<string, boolean>());

// 计算属性获取当前消息的展开状态
const isOpen = computed({
  get: () => openStates.value.get(props.mid) ?? false,
  set: (value) => {
    openStates.value.set(props.mid, value);
  },
});

// 组件卸载时清理该消息的状态
onBeforeUnmount(() => {
  openStates.value.delete(props.mid);
});
</script>

<template>
  <Collapsible
    v-if="results.length > 0 && shouldShowReferences"
    v-model:open="isOpen"
    class="w-full space-y-2"
  >
    <div class="flex items-center justify-between space-x-4">
      <h4 class="text-lg font-semibold flex items-center gap-2">
        <Link class="size-4" />
        {{ $t("search.search.source") }}
      </h4>
      <CollapsibleTrigger as-child>
        <Button variant="ghost" size="icon">
          <ChevronsUpDown class="size-4" />
        </Button>
      </CollapsibleTrigger>
    </div>
    <div class="text-sm grid grid-cols-1 md:grid-cols-4 gap-2">
      <HoverCard v-for="(result, idx) in results.slice(0, 4)" :key="result.link">
        <HoverCardTrigger as-child>
          <NuxtLink
            :to="result.link"
            target="_blank"
            class="flex flex-col gap-2 justify-between hover:bg-muted rounded-md border p-2 cursor-pointer"
          >
            <span class="line-clamp-2 text-wrap"> {{ idx + 1 }}. {{ result.title }} </span>

            <div class="flex flex-row justify-between items-center">
              <div class="flex flex-row gap-2 items-center">
                <img
                  :src="`https://favicon.cccyun.cc/${getDomain(result.link)}`"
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
                  alt="favicon"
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
    </div>
    <CollapsibleContent>
      <div class="text-sm grid grid-cols-4 gap-2">
        <HoverCard v-for="(result, idx) in results.slice(4)" :key="result.link">
          <HoverCardTrigger as-child>
            <NuxtLink
              :to="result.link"
              target="_blank"
              class="flex flex-col gap-2 justify-between hover:bg-muted rounded-md border p-2 cursor-pointer"
            >
              <span :href="result.link" class="line-clamp-2 text-wrap">
                {{ idx + 5 }}. {{ result.title }}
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
      </div>
    </CollapsibleContent>
  </Collapsible>
</template>
