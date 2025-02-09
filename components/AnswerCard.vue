<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { GripVertical, Image, Link } from "lucide-vue-next";

const props = defineProps<{
  message: Message;
  last: boolean;
}>();

const { render } = useMarkdown();

const chatStore = useChatStore();

const route = useRoute();
const { chatLoading } = storeToRefs(chatStore);

const conversationId = route.params.id as string;

const shouldShowReferences = computed(() => {
  const conversation = chatStore.conversations[conversationId];
  const messages = conversation.messages as Message[];

  if (props.message.mid !== messages[messages.length - 1].mid) {
    return true;
  }
  return !chatLoading.value;
});

// async function copy(text: string) {
//   if (!text) {
//     return;
//   }
//   await navigator.clipboard.writeText(text);
//   toast.success(t("common.toast.copySuccess"));
// }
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
            <AccordionContent class="px-2">
              <div class="border text-center py-4 border-dashed rounded-lg text-muted-foreground">
                Empty
              </div>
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
    <SearchResult
      v-if="message.searchResults.length > 0 && shouldShowReferences"
      class="md:hidden"
      :mid="message.mid"
      :results="message.searchResults"
    />
  </div>
</template>
