<script lang="ts" setup>
import type { Message } from "~/types/chat.type";
import { Copy, GripVertical, RotateCcw } from "lucide-vue-next";

import { toast } from "vue-sonner";

const props = defineProps<{
  message: Message;
  last: boolean;
}>();

const { t } = useI18n();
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

async function copy(text: string) {
  if (!text) {
    return;
  }
  await navigator.clipboard.writeText(text);
  toast.success(t("common.toast.copySuccess"));
}
</script>

<template>
  <div class="flex flex-col gap-4" :class="{ 'min-h-[calc(100vh-140px)]': last }">
    <div class="flex flex-row items-center text-2xl font-bold">
      <GripVertical class="mr-1 size-5 flex-none text-primary" />
      {{ message.query }}
    </div>
    <SearchSteps :message="message" />
    <div
      v-if="message.answer"
      class="prose prose-stone max-w-full text-justify dark:prose-invert"
      v-html="render(message.answer)"
    />
    <div v-else class="flex flex-col gap-2">
      <Skeleton class="h-4 w-[250px]" />
      <Skeleton class="h-4 w-[200px]" />
      <Skeleton class="h-4 w-[280px]" />
    </div>
    <template v-if="!chatStore.chatLoading">
      <div class="flex flex-row items-center justify-between text-muted-foreground">
        <Button variant="ghost">
          <RotateCcw class="size-3 mr-1" />
          <span>{{ $t("search.search.rewrite") }}</span>
        </Button>
        <Button variant="ghost" size="icon" @click="copy(message.answer)">
          <Copy class="size-4" />
        </Button>
      </div>
      <SearchResult
        v-if="message.searchResults.length > 0 && shouldShowReferences"
        :mid="message.mid"
        :results="message.searchResults"
        class="opacity-0 transition-opacity duration-300"
        :class="{ 'opacity-100': !chatStore.chatLoading }"
      />
    </template>
  </div>
</template>
