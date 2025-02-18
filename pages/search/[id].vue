<script setup lang="ts">
import type { ApiResponse, ConversationResponse, Message } from "~/types/chat.type";
import { toast } from "vue-sonner";

const route = useRoute();
const router = useRouter();
const conversationId = computed(() => {
  return route.params.id as string;
});

const chatStore = useChatStore();

const { t } = useI18n();

const localPath = useLocalePath();

const conversationTitle = computed(() => {
  return chatStore.conversations[conversationId.value]?.title ?? t("search.step.newChat");
});

useSeoMeta({
  title: `${conversationTitle.value} - Knower`,
});

// 监听路由变化，终止当前对话
router.beforeEach((to, from, next) => {
  if (chatStore.chatLoading && !from.name?.toString().startsWith("index")) {
    chatStore.abortChat();
  }
  next();
});

// 用于显示的消息列表，会跟随 store 更新
const storeMessages = computed(() => {
  if (!conversationId.value || !chatStore.conversations[conversationId.value]) {
    return [];
  }
  return chatStore.conversations[conversationId.value].messages as Message[];
});

// 用于加载和临时存储 API 返回的消息
const apiMessages = ref<Message[]>([]);

// 合并两个来源的消息
const messages = computed(() => {
  return apiMessages.value.length > 0 ? apiMessages.value : storeMessages.value;
});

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
  if (chatStore.scrollHandler === undefined || chatStore.scrollHandler === null) {
    chatStore.registerScrollHandler(scrollToBottom);
  }
  // 如果是从首页来的，且store中已有数据，直接使用store中的数据，不需要重新请求API
  if (
    conversationId.value &&
    chatStore.conversations[conversationId.value] &&
    chatStore.conversations[conversationId.value].messages.length > 0
  ) {
    // 使用 nextTick 确保在数据渲染后执行滚动
    scrollToBottom();
    return;
  }

  try {
    if (!conversationId.value) {
      navigateTo({
        path: localPath("/"),
      });
      return;
    }

    const { csrf, headerName } = useCsrf();
    const { data, error } = await useFetch<ApiResponse<ConversationResponse>>(
      `/api/v1/search/conversation/${conversationId.value}`,
      {
        method: "GET",
        timeout: 10000,
        key: conversationId.value,
        headers: {
          [headerName]: csrf,
        },
      }
    );

    if (error.value) {
      throw error.value;
    }

    if (!data.value) {
      throw new Error(t("common.toast.networkError"));
    }

    const { code, msg, data: resultItem } = data.value;

    if (code !== 200 || resultItem === null) {
      throw new Error(msg || t("common.toast.networkError"));
    }

    if (resultItem.owner) {
      chatStore.updateConversation(resultItem);
    } else {
      apiMessages.value = resultItem.messages.map(message => ({
        ...message,
        steps: [],
        searchResults: [],
      }));
    }
  } catch (err) {
    console.error("Failed to fetch conversation:", err);
    toast.error(err instanceof Error ? err.message : t("common.toast.networkError"));
    // 如果获取失败且本地没有数据，跳转到首页
    if (!chatStore.conversations[conversationId.value]) {
      navigateTo({
        path: localPath("/"),
      });
    }
  }
});
</script>

<template>
  <div class="px-4 lg:px-0">
    <template v-if="messages.length === 0">
      <div class="flex flex-col gap-40 mb-6">
        <AnswerCard
          v-for="(message, index) in messages"
          :key="message.mid"
          :message="message"
          :last="index === messages.length - 1"
        />
      </div>
      <div class="sticky bottom-0 h-16 bg-background">
        <InputBar mode="mini" />
      </div>
    </template>
    <ClientOnly v-else>
      <div class="flex md:grid md:gap-3 md:grid-cols-3 gap-2">
        <div class="md:col-span-2 w-full flex flex-col gap-2">
          <Skeleton class="h-8 w-full" />
          <div class="flex flex-row gap-2">
            <Skeleton class="h-6 w-[250px]" />
            <Skeleton class="h-6 w-80" />
            <Skeleton class="h-6 w-96" />
          </div>
          <div class="flex flex-row gap-2">
            <Skeleton class="h-6 w-2/3" />
            <Skeleton class="h-6 w-1/3" />
          </div>
          <Skeleton class="h-6 w-[280px]" />
          <div class="md:hidden grid grid-cols-2 mt-4 gap-4">
            <Skeleton class="h-16" />
            <Skeleton class="h-16" />
          </div>
        </div>
        <Skeleton class="h-64 w-full" />
      </div>
    </ClientOnly>
  </div>
</template>
