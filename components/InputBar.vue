<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";
import { ArrowRight, ImageUp, Loader2, Squircle } from "lucide-vue-next";
import { toast } from "vue-sonner";
import { useChatStore } from "~/stores/chat";

const props = withDefaults(
  defineProps<{
    mode?: "default" | "mini";
    class?: HTMLAttributes["class"];
    textAreaClass?: HTMLAttributes["class"];
  }>(),
  {
    mode: "default",
  }
);

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const chatStore = useChatStore();

const { chatLoading } = storeToRefs(chatStore);

// 当前的问题
const query = ref("");
const conversationId = route.params.id as string;

const askInput = ref<HTMLInputElement | null>(null);

/**
 * 提交问题
 *
 * @param event 事件
 */
async function handleSubmit(event: Event) {
  // 阻止默认行为并检查提交条件
  if (event instanceof KeyboardEvent) {
    // 回车键提交，但shift+回车允许换行
    if (!event.shiftKey && event.key === "Enter") {
      event.preventDefault();
    } else {
      return;
    }
  }

  // 如果是鼠标点击、触摸或指针事件，直接处理
  // 如果是键盘事件，只在按下回车且没有按shift时处理
  if (
    !(
      (event instanceof KeyboardEvent && !event.shiftKey && event.key === "Enter") ||
      event instanceof MouseEvent ||
      event instanceof TouchEvent ||
      event instanceof PointerEvent
    )
  ) {
    return;
  }

  const trimmedQuery = query.value.trim();
  if (!trimmedQuery) {
    toast.error(t("common.toast.inputEmpty"));
    return;
  }

  chatLoading.value = true;

  try {
    await chatStore.chat(conversationId ?? null, trimmedQuery, (cid: string) => {
      if (!conversationId) {
        router.push({
          path: `/search/${cid}`,
          query: {
            query: trimmedQuery,
            from: "home",
          },
        });
      }
    });
    query.value = "";
    askInput.value?.focus();
  } catch (error) {
    query.value = trimmedQuery;
    if (error instanceof TypeError) {
      toast.error(t("common.toast.networkError"));
    } else {
      toast.error(t("common.toast.unknownError"));
    }
  } finally {
    chatLoading.value = false;
  }
}
</script>

<template>
  <div :class="cn('flex flex-col rounded-3xl border-2 bg-muted', props.class)">
    <template v-if="props.mode === 'default'">
      <Textarea
        v-model="query"
        :autofocus="props.mode === 'default'"
        :placeholder="$t('layout.home.search.placeholder')"
        :disabled="chatLoading"
        :class="
          cn(
            'resize-none rounded-t-3xl border-none bg-muted px-4 pt-4 text-base focus-visible:ring-transparent focus-visible:ring-offset-0 md:max-h-16',
            props.textAreaClass
          )
        "
        @keydown="handleSubmit($event)"
      />
      <div class="justify flex items-center justify-between gap-2 p-2">
        <Button size="icon" variant="ghost" class="rounded-xl" :disabled="true">
          <ImageUp class="size-5" />
        </Button>
        <Button
          size="icon"
          :variant="query.trim().length > 0 ? 'default' : 'outline'"
          class="rounded-xl"
          :disabled="chatLoading || query.trim().length === 0"
          @click="handleSubmit($event)"
          @touchend="handleSubmit($event)"
        >
          <ArrowRight v-if="!chatLoading" class="size-5" />
          <Loader2 v-else class="h-5 w-5 animate-spin" />
        </Button>
      </div>
    </template>
    <template v-else-if="props.mode === 'mini'">
      <div class="flex items-center justify-between p-2">
        <Button size="icon" variant="ghost" class="rounded-xl" :disabled="true">
          <ImageUp class="size-5" />
        </Button>
        <Input
          v-model="query"
          rel="askInput"
          :autofocus="props.mode === 'mini'"
          :placeholder="$t('layout.home.search.askPlaceholder')"
          :disabled="chatLoading"
          :class="
            cn(
              'border-none px-1 text-base shadow-none focus-visible:ring-transparent focus-visible:ring-offset-0',
              props.textAreaClass
            )
          "
          @keydown="handleSubmit($event)"
        />

        <Button
          size="icon"
          :variant="chatLoading ? 'destructive' : query.trim().length > 0 ? 'default' : 'outline'"
          class="rounded-xl"
          :disabled="query.trim().length === 0"
          @click="chatLoading ? chatStore.abortChat() : handleSubmit($event)"
          @touchend="chatLoading ? chatStore.abortChat() : handleSubmit($event)"
        >
          <ArrowRight v-if="!chatLoading" class="size-5" />
          <Squircle v-else class="size-5" />
        </Button>
      </div>
    </template>
  </div>
</template>
