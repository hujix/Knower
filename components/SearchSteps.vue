<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { CheckCheck, CheckCircle, Dot, LifeBuoy, Sparkles } from "lucide-vue-next";

import { MessageType } from "~/types/chat.type";

const props = defineProps<{
  message: Message;
  last: boolean;
}>();

const chatStore = useChatStore();
const { chatLoading } = storeToRefs(chatStore);

// 使用 Map 存储每个消息的展开状态
const openStates = ref(new Map<string, boolean>());

// 计算属性获取当前消息的展开状态
const isOpen = computed({
  get: () => openStates.value.get(props.message.mid) ?? chatLoading.value,
  set: (value) => {
    openStates.value.set(props.message.mid, value);
  },
});

// 监听 chatLoading 变化，只更新未设置状态的消息
watch(chatLoading, () => {
  if (!openStates.value.has(props.message.mid)) {
    openStates.value.set(props.message.mid, false);
  }
});

// 组件卸载时清理该消息的状态
onBeforeUnmount(() => {
  openStates.value.delete(props.message.mid);
});
</script>

<template>
  <Collapsible v-model:open="isOpen" class="border rounded-md p-1">
    <CollapsibleTrigger
      class="flex z-10 flex-row w-full text-sm items-center justify-between text-muted-foreground gap-2 hover:bg-muted p-1 rounded-md"
    >
      <div class="flex flex-row gap-2 items-center w-[92%]">
        <Sparkles class="size-4 flex-none text-primary" />
        <span v-if="chatLoading && last" class="truncate">
          {{ $t("search.step.analyze", { query: message.query }) }}
        </span>
        <span v-else>
          {{ $t("search.step.done") }}
        </span>
      </div>
      <LifeBuoy
        v-if="chatLoading && last"
        class="animate-spin flex-none size-4 text-muted-foreground"
      />
      <CheckCheck v-else class="size-4 text-primary flex-none" />
    </CollapsibleTrigger>
    <CollapsibleContent class="p-1">
      <div class="flex flex-col gap-2">
        <template v-if="message.steps.length > 0">
          <div v-for="(step, idx) in message.steps" :key="idx" class="flex flex-col">
            <div class="flex flex-row gap-1 items-center">
              <Dot
                v-if="idx === message.steps.length - 1 && chatLoading"
                class="size-4 text-primary animate-ping"
              />
              <CheckCircle v-else class="size-4 text-primary" />
              <span class="text-muted-foreground text-sm">
                {{ step.title }}
              </span>
            </div>
            <div class="text-muted-foreground ml-5">
              <Badge
                v-if="
                  [MessageType.CHUNK, MessageType.INTENT, MessageType.SEARCH].includes(step.type)
                "
                class="text-muted-foreground text-nowrap"
                variant="secondary"
              >
                {{ step.content }}
              </Badge>
              <template v-else-if="[MessageType.QUERIES, MessageType.ANSWER].includes(step.type)">
                <div v-if="step.content.length > 0" class="flex flex-row flex-wrap gap-2">
                  <Badge
                    v-for="(query, _idx) in step.content"
                    :key="_idx"
                    class="text-nowrap"
                    variant="secondary"
                  >
                    {{ query }}
                  </Badge>
                </div>
                <span v-else variant="secondary" class="text-xs bg-muted rounded-lg p-1">
                  <template v-if="step.type === MessageType.QUERIES">
                    {{ $t("search.step.emptyQuery") }}
                  </template>
                  <template v-else>
                    {{ $t("search.step.emptyAnswer") }}
                  </template>
                </span>
              </template>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="flex flex-row gap-2 items-center">
            <Skeleton class="size-4 rounded-full" />
            <Skeleton class="h-4 w-12" />
          </div>
          <Skeleton class="h-4 w-60" />
        </template>
      </div>
    </CollapsibleContent>
  </Collapsible>
</template>
