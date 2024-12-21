<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { CheckCheck, CheckCircle, Dot, LifeBuoy, Search } from "lucide-vue-next";

import { MessageType } from "~/types/chat.type";

const props = defineProps<{
  message: Message;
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
watch(chatLoading, (value) => {
  if (!openStates.value.has(props.message.mid)) {
    openStates.value.set(props.message.mid, value);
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
      class="flex z-10 flex-row items-center w-full hover:bg-muted p-1 rounded-md"
    >
      <div class="flex flex-row items-center">
        <Search class="mr-1 size-4 text-primary" />
        <Transition name="fade" mode="out-in">
          <span v-if="chatLoading" class="text-muted-foreground transition-all duration-300">
            {{ $t("search.analyze", { query: message.query }) }}
          </span>
          <span v-else class="text-muted-foreground transition-all duration-300">
            {{ $t("search.done") }}
          </span>
        </Transition>
      </div>
      <div class="ml-auto">
        <Transition name="fade" mode="out-in">
          <LifeBuoy
            v-if="chatLoading"
            class="mr-1 animate-spin size-4 text-muted-foreground transition-all duration-300"
          />
          <CheckCheck v-else class="mr-1 size-4 text-primary transition-all duration-300" />
        </Transition>
      </div>
    </CollapsibleTrigger>
    <CollapsibleContent class="p-1">
      <div class="flex flex-col gap-2">
        <template v-if="message.steps.length > 0">
          <div v-for="(step, idx) in message.steps" :key="idx" class="flex flex-col">
            <div class="flex flex-row items-center">
              <Dot
                v-if="idx === message.steps.length - 1 && chatLoading"
                class="mr-2 size-4 text-primary animate-ping"
              />
              <CheckCircle v-else class="mr-2 size-4 text-primary" />
              <span class="text-muted-foreground text-base">
                {{ step.title }}
              </span>
            </div>
            <div class="text-muted-foreground ml-5">
              <span
                v-if="
                  [MessageType.CHUNK, MessageType.INTENT, MessageType.SEARCH].includes(step.type)
                "
                class="text-sm bg-muted rounded-lg w-fit py-1 px-2"
              >
                {{ step.content }}
              </span>
              <template v-else-if="[MessageType.QUERIES, MessageType.ANSWER].includes(step.type)">
                <div v-if="step.content.length > 0" class="flex flex-row gap-2">
                  <Badge v-for="(query, _idx) in step.content" :key="_idx" variant="secondary">
                    {{ query }}
                  </Badge>
                </div>
                <span v-else variant="secondary" class="text-sm bg-muted rounded-lg w-fit p-1">
                  <template v-if="step.type === MessageType.QUERIES">
                    {{ $t("search.emptyQuery") }}
                  </template>
                  <template v-else>
                    {{ $t("search.emptyAnswer") }}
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
