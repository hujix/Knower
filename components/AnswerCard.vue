<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { GripVertical } from "lucide-vue-next";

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
    <SearchSteps v-if="chatLoading || message.steps.length > 0" :message="message" :last="last" />
    <article
      v-if="message.answer"
      class="prose whitespace-normal prose-img:mx-auto prose-img:my-0 prose-img:rounded-md prose-stone max-w-full text-justify dark:prose-invert"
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
    <SearchResult
      v-if="message.searchResults.length > 0 && shouldShowReferences"
      :mid="message.mid"
      :results="message.searchResults"
    />
  </div>
</template>
