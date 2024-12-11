<script setup lang="ts">
import type { Message } from "~/types/chat.type";
import { GripVertical } from "lucide-vue-next";
import { toast } from "vue-sonner";

const route = useRoute();
const router = useRouter();
const conversationId = route.params.id as string;
const query = route.query as { query?: string; from?: string };

const chatStore = useChatStore();

const scrollArea = ref<HTMLElement | null>(null);

const { t } = useI18n();

const localPath = useLocalePath();

const messages = computed(() => {
  if (!conversationId) {
    return [];
  }
  if (!chatStore.messages[conversationId]) {
    return [];
  }
  return chatStore.messages[conversationId].messages as Message[];
});

async function queryMessages(cId: string) {
  const data = await $fetch(`/api/conversation/${cId}`, {
    method: "GET",
  });
  console.error("data", data);
}

// 加载会话数据
onMounted(async () => {
  chatStore.registerScrollHandler(scrollToBottom);

  const fromHome = query.from === "home";
  try {
    if (!fromHome && conversationId) {
      await queryMessages(conversationId);
    } else {
      // toast.error("Conversation not found");
      // router.push({
      //   path: localPath("/"),
      // });
    }
    scrollToBottom();
  } catch (error) {
    console.error("Failed to load conversation:", error);
    toast.error(t("toast.error.network.title"), {
      description: t("toast.error.network.description"),
    });
    router.push({
      path: localPath("/"),
    });
  }
});

// 定义滚动方法
function scrollToBottom() {
  nextTick(() => {
    scrollArea.value?.scrollTo({
      top: scrollArea.value?.scrollHeight,
      behavior: "smooth",
    });
  });
}
</script>

<template>
  <div class="max-w-4xl px-4 md:mx-auto md:px-0">
    <!-- 对话内容区域 -->
    <div ref="scrollArea" class="flex flex-col gap-24 overflow-y-auto">
      <div
        v-for="(message, index) in messages"
        :key="message.mid"
        class="flex flex-col gap-4 rounded-lg"
        :class="{ 'min-h-[calc(100vh-100px)]': index === messages.length - 1 }"
      >
        <div
          class="flex flex-row items-center text-2xl font-bold underline decoration-sky-500 decoration-wavy underline-offset-4"
        >
          <GripVertical class="mr-1 size-5 text-primary" />
          {{ message.query }}
        </div>
        <div v-if="message.answer">
          <MarkdownRender :content="message.answer" />
        </div>
        <div v-else class="flex flex-col gap-2">
          <Skeleton class="h-4 w-[250px]" />
          <Skeleton class="h-4 w-[200px]" />
          <Skeleton class="h-4 w-[280px]" />
        </div>
      </div>
    </div>

    <!-- 输入框 -->
    <div class="static bottom-4 left-0 w-full">
      <InputBar mode="mini" class="mx-4 md:mx-1" />
    </div>
  </div>
</template>
