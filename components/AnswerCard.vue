<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { useMediaQuery } from "@vueuse/core";

import { ChevronsUpDown, GripVertical, Image, Link } from "lucide-vue-next";

const props = defineProps<{
  message: Message;
  last: boolean;
}>();

const { render } = useMarkdown();

const chatStore = useChatStore();

const route = useRoute();
const { chatLoading } = storeToRefs(chatStore);

const conversationId = computed(() => route.params.id as string);

const shouldShowReferences = computed(() => {
  const conversation = chatStore.conversations[conversationId.value];
  const messages = conversation.messages as Message[];

  if (props.message.mid !== messages[messages.length - 1].mid) {
    return true;
  }
  return !chatLoading.value;
});

const images = computed(() => {
  const images: string[] = [];
  props.message.searchResults.forEach((result) => {
    images.push(...result.images);
  });
  return images;
});

const isMobile = useMediaQuery("(max-width: 768px)");
const isLarge = useMediaQuery("(min-width: 1024px)");

// 使用 Map 存储每个消息的展开状态
const openStates = ref(new Map<string, boolean>());

// 计算属性获取当前消息的展开状态
const isOpen = computed({
  get: () => openStates.value.get(props.message.mid) ?? false,
  set: (value) => {
    openStates.value.set(props.message.mid, value);
  },
});

// 根据屏幕尺寸确定显示数量
const displayCount = computed(() => {
  if (isLarge.value) {
    return 4;
  }
  if (!isMobile.value) {
    return 3;
  }
  return 2; // default/mobile
});

// 组件卸载时清理该消息的状态
onBeforeUnmount(() => {
  openStates.value.delete(props.message.mid);
});
</script>

<template>
  <div class="flex flex-col gap-4" :class="{ 'min-h-[calc(100vh-140px)]': last }">
    <div class="flex flex-row items-center gap-1 text-xl md:text-2xl font-bold">
      <GripVertical class="size-5 flex-none text-primary" />
      <span class="text-ellipsis line-clamp-2">
        {{ message.query }}
      </span>
    </div>
    <div class="md:grid md:gap-3 md:grid-cols-3">
      <div class="md:col-span-2">
        <SearchSteps
          v-if="chatLoading || message.steps.length > 0"
          :message="message"
          :last="last"
          class="mb-2"
        />
        <article
          v-if="message.answer"
          class="prose whitespace-normal prose-img:mx-auto prose-img:my-0 prose-img:rounded-md prose-stone max-w-full dark:prose-invert"
          v-html="render(message.answer)"
        />
        <div v-else-if="!message.answer && !chatStore.chatLoading">
          {{ $t("chat.blankAnswer") }}
        </div>
        <div v-else class="flex flex-col gap-2">
          <Skeleton class="h-4 w-[250px]" />
          <Skeleton class="h-4 w-[200px]" />
          <Skeleton class="h-4 w-[280px]" />
        </div>
      </div>
      <div class="hidden rounded-lg md:block min-h-80 md:col-span-1 border h-fit sticky top-12">
        <Accordion type="single" collapsible default-value="source">
          <AccordionItem value="image">
            <AccordionTrigger class="py-0 px-2">
              <h4 class="text-md font-semibold flex items-center p-2 gap-2">
                <Image class="size-3" />
                {{ $t("search.search.image") }}
              </h4>
            </AccordionTrigger>
            <AccordionContent class="px-3">
              <div v-if="images.length > 0" class="h-[calc(100vh-330px)] flex flex-col gap-2">
                <img :src="images[0]" class="rounded-md shadow-md" referrerpolicy="no-referrer" />
                <div class="grid grid-cols-2 gap-2">
                  <div class="grid-cols-1 flex flex-col gap-2">
                    <template v-for="(image, idx) in images.slice(1, 5)">
                      <img
                        v-if="idx % 2 === 0"
                        :key="idx"
                        :src="image"
                        class="rounded-md shadow-md"
                        referrerpolicy="no-referrer"
                      />
                    </template>
                  </div>
                  <div class="grid-cols-1 flex flex-col gap-2">
                    <template v-for="(image, idx) in images.slice(1, 5)">
                      <img
                        v-if="idx % 2 !== 0"
                        :key="idx"
                        :src="image"
                        class="rounded-md shadow-md"
                        referrerpolicy="no-referrer"
                      />
                    </template>
                  </div>
                </div>
              </div>
              <template v-else>
                <div
                  class="border text-center mx-2 py-4 border-dashed rounded-lg text-muted-foreground"
                >
                  {{ chatLoading ? "Loading..." : "Empty" }}
                </div>
              </template>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="source">
            <AccordionTrigger class="py-0 px-2">
              <h4 class="text-md font-semibold flex items-center p-2 gap-2">
                <Link class="size-3" />
                {{ $t("search.search.source") }}
              </h4>
            </AccordionTrigger>
            <AccordionContent>
              <ScrollArea
                v-if="message.searchResults.length > 0"
                class="h-[calc(100vh-330px)] px-3"
              >
                <SearchResultCard
                  v-for="(result, idx) in message.searchResults"
                  :key="result.link"
                  class="mb-2"
                  :result="result"
                  :idx="idx"
                  :detail="true"
                />
              </ScrollArea>
              <template v-else>
                <div
                  class="border text-center mx-2 py-4 border-dashed rounded-lg text-muted-foreground"
                >
                  {{ chatLoading ? "Loading..." : "Empty" }}
                </div>
              </template>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
    <Collapsible
      v-if="message.searchResults.length > 0 && shouldShowReferences"
      v-model:open="isOpen"
      class="w-full space-y-2 md:hidden"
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
      <div class="text-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
        <SearchResultCard
          v-for="(result, idx) in message.searchResults.slice(0, displayCount)"
          :key="result.link"
          :result="result"
          :idx="idx"
        />
      </div>
      <CollapsibleContent>
        <div class="text-sm grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          <SearchResultCard
            v-for="(result, idx) in message.searchResults.slice(displayCount)"
            :key="result.link"
            :result="result"
            :idx="idx + displayCount"
          />
        </div>
      </CollapsibleContent>
    </Collapsible>
  </div>
</template>
