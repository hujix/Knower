<script setup lang="ts">
import type { Message } from "~/types/chat.type";
import { GripVertical } from "lucide-vue-next";
import { toast } from "vue-sonner";

const route = useRoute();
const router = useRouter();
const conversationId = route.params.id as string;
const query = route.query as { query?: string; from?: string };

const chatStore = useChatStore();

const { t } = useI18n();

const localPath = useLocalePath();

useSeoMeta({
  title: `${chatStore.conversations[conversationId]?.title ?? t("search.step.newChat")} - Knower`,
});

// 监听路由变化，终止当前对话
router.beforeEach((to, from, next) => {
  if (chatStore.chatLoading) {
    chatStore.abortChat();
  }
  next();
});

const messages = computed(() => {
  if (!conversationId) {
    return [];
  }
  if (!chatStore.conversations[conversationId]) {
    return [];
  }
  return chatStore.conversations[conversationId].messages as Message[];
});

// async function queryMessages(cId: string) {
//   const data = await $fetch(`/api/conversation/${cId}`, {
//     method: "GET",
//   });
//   console.error("data", data);
// }

/**
 * 定义滚动方法
 */
function scrollToBottom() {
  nextTick(() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  });
}

onMounted(async () => {
  chatStore.registerScrollHandler(scrollToBottom);
  const fromHome = query.from === "home";

  // if (messages.value.length === 0) {
  //   await router.push({
  //     path: localPath("/"),
  //   });
  //   return;
  // }

  try {
    if (!conversationId) {
      navigateTo({
        path: localPath("/"),
      });
    }

    if (!fromHome) {
      const response = await $fetch(`/api/v1/search/conversation/${conversationId}`, {
        method: "GET",
        key: conversationId,
        timeout: 10000,
      });

      if (response.code === 200) {
        await chatStore.updateConversation(conversationId, response.data || []);
      } else if (response.code === 400) {
        toast.error(t("common.toast.paramError"));
      } else if (response.code === 401) {
        toast.error(t("common.toast.unauthorized"));
      } else {
        toast.error(t("common.toast.unknownError"));
      }
    }

    scrollToBottom();
  } catch (error) {
    console.error("Failed to load conversation:", error);
    toast.error(t("common.toast.networkError"));
    navigateTo({
      path: localPath("/"),
    });
  }
});
</script>

<template>
  <div class="md:max-w-3xl lg:max-w-4xl md:mx-auto md:px-0">
    <template v-if="messages.length > 0">
      <div class="flex flex-col gap-24 mb-6">
        <div
          v-for="(message, index) in messages"
          :key="message.mid"
          class="flex flex-col gap-4 rounded-lg"
          :class="{ 'min-h-[calc(100vh-140px)]': index === messages.length - 1 }"
        >
          <div class="flex flex-row items-center text-2xl font-bold">
            <GripVertical class="mr-1 size-5 flex-none text-primary" />
            {{ message.query }}
          </div>
          <SearchSteps v-if="message.steps.length > 0" :message="message" />
          <div v-if="message.answer">
            <MarkdownRender :content="message.answer" />
          </div>
          <div v-else class="flex flex-col gap-2">
            <Skeleton class="h-4 w-[250px]" />
            <Skeleton class="h-4 w-[200px]" />
            <Skeleton class="h-4 w-[280px]" />
          </div>
          <SearchResult :mid="message.mid" :results="message.searchResults" />
        </div>
      </div>
      <div class="sticky bottom-0 h-16 bg-background">
        <InputBar mode="mini" class="mx-4 md:mx-1" />
      </div>
    </template>
    <div v-else class="flex flex-col gap-4 text-muted">
      <div class="flex flex-row items-center gap-2">
        <Skeleton class="h-8 w-4" />
        <Skeleton class="h-8 w-96" />
      </div>
      <div class="flex flex-col gap-2">
        <div class="flex flex-row gap-2">
          <Skeleton class="h-5 w-[250px]" />
          <Skeleton class="h-5 w-80" />
          <Skeleton class="h-5 w-96" />
        </div>
        <div class="flex flex-row gap-2">
          <Skeleton class="h-5 w-2/3" />
          <Skeleton class="h-5 w-1/3" />
        </div>
        <Skeleton class="h-5 w-[280px]" />
        <div class="grid grid-cols-4 gap-2">
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
        </div>
      </div>
    </div>
  </div>
</template>
