<script setup lang="ts">
import type { Message } from "~/types/chat.type";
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

// 注册滚动处理器
onMounted(() => {
  chatStore.registerScrollHandler(scrollToBottom);
});
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col justify-between px-4 md:mx-auto md:px-0">
    <!-- 对话内容区域 -->
    <div ref="scrollArea" class="flex h-full flex-col gap-14 overflow-y-auto">
      <div
        v-for="(message, index) in messages"
        :key="message.mid"
        class="flex flex-col gap-4 rounded-lg"
        :class="{ 'min-h-[calc(100vh-120px)]': index === messages.length - 1 }"
      >
        <!-- 问题 -->
        <div class="col-span-3 text-2xl font-bold">
          {{ message.query }}
        </div>

        <!-- 回答区域 -->
        <div class="grid grid-cols-3 gap-4">
          <!-- 主要回答内容 -->
          <div :class="message.reference?.length ? 'col-span-2' : 'col-span-3'">
            <div v-if="message.answer">
              <MarkdownRender :content="message.answer" />
            </div>
            <div v-else class="flex flex-col gap-2">
              <Skeleton class="h-4 w-[250px]" />
              <Skeleton class="h-4 w-[200px]" />
              <Skeleton class="h-4 w-[280px]" />
            </div>
          </div>

          <!-- 引用信息侧边栏 -->
          <ScrollArea
            v-if="message.reference?.length"
            class="col-span-1 max-h-80 rounded-lg bg-muted p-4"
          >
            <div class="flex flex-col gap-4">
              <div
                v-for="(ref, refIndex) in message.reference"
                :key="refIndex"
                class="flex flex-col gap-1"
              >
                <a
                  href="ref.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-sm font-medium hover:underline"
                >
                  {{ ref }}
                </a>
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>

    <!-- 输入框 -->
    <div class="sticky bottom-4 w-full">
      <InputBar mode="mini" class="mx-4 md:mx-1" />
    </div>
  </div>
</template>
