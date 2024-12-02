<script setup lang="ts">
const route = useRoute();
const conversationId = route.params.id as string;
const chatStore = useChatStore();
const { loading, fetchConversation } = useConversation();

const { chatQuestion } = storeToRefs(chatStore);

onMounted(async () => {
  const { conversation, messages } = await fetchConversation(conversationId);
  chatStore.setConversationData(conversation, messages);

  try {
    if (conversationId && chatQuestion.value) {
      await chatStore.chat();
    }
  } catch (error) {
    console.error("Failed search:", error);
  }
});

const contents = computed(() => chatStore.getChatContents());
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col justify-between px-4 md:mx-auto md:px-0">
    <div v-if="loading" class="flex justify-center py-8">
      <LoaderCircle class="size-8 animate-spin text-primary" />
    </div>

    <template v-else>
      <div class="flex h-full flex-col gap-52">
        <div
          v-for="(content, index) in contents"
          :key="index"
          :class="{ 'min-h-full': index === contents.length - 1 }"
        >
          <div class="col-span-3 mb-2 text-2xl font-bold">
            {{ content.question }}
          </div>
          <div class="grid grid-cols-3">
            <div :class="content.reference.length !== 0 ? 'col-span-2' : 'col-span-3'">
              <div v-if="content.answer">
                <MarkdownRender :content="content.answer" />
              </div>
              <div v-else class="flex justify-center">
                <LoaderCircle class="size-8 animate-spin text-primary" />
              </div>
            </div>
            <ScrollArea
              v-if="content.reference.length !== 0"
              class="col-span-1 max-h-80 rounded-lg bg-muted p-2"
            >
              <div v-for="reference in content.reference" :key="reference.url" class="mb-2 h-8">
                <a :href="reference.url">{{ reference.title }}</a>
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
