<script setup lang="ts">
import { LoaderCircle } from "lucide-vue-next";
import { storeToRefs } from "pinia";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

import { useChatStore } from "~/stores/chat";

const localePath = useLocalePath();

const route = useRoute();
const searchId = ref(route.params.id as string);

const router = useRouter();

const chatStore = useChatStore();
const { chatQuestion, messages } = storeToRefs(chatStore);

onMounted(async () => {
  try {
    if (searchId.value && chatQuestion.value) {
      await chatStore.chat();
    } else if (messages.value.length === 0) {
      router.push(localePath("/search"));
    }
  } catch (error) {
    console.error("Failed search:", error);
  }
});

const contents = computed(() => chatStore.getChatContents());
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col justify-between px-4 md:mx-auto md:px-0">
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
  </div>
</template>
