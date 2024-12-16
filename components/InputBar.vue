<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";
import { ArrowRight, ImageUp, Loader2 } from "lucide-vue-next";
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
async function handleSubmit(event: KeyboardEvent | PointerEvent) {
  if (
    (event instanceof KeyboardEvent && !event.shiftKey && event.key === "Enter") ||
    (event instanceof PointerEvent && event.type === "click")
  ) {
    event instanceof KeyboardEvent && event.preventDefault();
    chatLoading.value = true;

    const tmpQuery = query.value.trim() as string;

    try {
      if (!query.value.trim()) {
        toast.error(t("toast.error.empty.title"), {
          description: t("toast.error.empty.description"),
        });
        chatLoading.value = false;
      }
      await chatStore.chat(conversationId ?? null, tmpQuery, (cid: string) => {
        if (conversationId === undefined || conversationId === null) {
          router.push({
            path: `/search/${cid}`,
            query: {
              query: tmpQuery,
              from: "home",
            },
          });
        }
      });
      query.value = "";
      askInput.value?.focus();
    } catch (error) {
      query.value = tmpQuery;
      if (error instanceof TypeError) {
        toast.error(t("toast.error.network.title"), {
          description: t("toast.error.network.description"),
          action: {
            label: t("toast.error.network.action"),
            onClick: () =>
              handleSubmit(
                new KeyboardEvent("keydown", {
                  key: "Enter",
                  shiftKey: false,
                })
              ),
          },
        });
      } else {
        toast.error(t("toast.error.unknown.title"), {
          description: t("toast.error.unknown.description"),
          action: {
            label: t("toast.error.unknown.action"),
            onClick: () => console.error(error),
          },
        });
      }
    } finally {
      chatLoading.value = false;
    }
  }
}
</script>

<template>
  <div
    :class="
      cn('flex flex-col rounded-3xl border-2 border-gray-200 bg-muted px-4 md:px-0', props.class)
    "
  >
    <template v-if="props.mode === 'default'">
      <Textarea
        v-model="query"
        :autofocus="props.mode === 'default'"
        :placeholder="$t('chat.input.placeholder')"
        :disabled="chatLoading"
        :class="
          cn(
            'h-9 resize-none rounded-3xl border-none bg-muted px-4 pt-1 text-base focus-visible:ring-transparent focus-visible:ring-offset-0 md:max-h-14 md:min-h-14 md:py-2',
            props.textAreaClass
          )
        "
        @keydown="handleSubmit"
      />
      <div class="justify flex items-center justify-between gap-2 p-2">
        <Button size="icon" variant="ghost" class="rounded-xl" :disabled="chatLoading">
          <ImageUp class="size-5" />
        </Button>
        <Button
          size="icon"
          :variant="query.trim().length > 0 ? 'default' : 'outline'"
          class="rounded-xl"
          :disabled="chatLoading || query.trim().length === 0"
          @click="handleSubmit"
        >
          <ArrowRight v-if="!chatLoading" class="size-5" />
          <Loader2 v-else class="h-5 w-5 animate-spin" />
        </Button>
      </div>
    </template>
    <template v-else-if="props.mode === 'mini'">
      <div class="flex items-center justify-between gap-1 p-2">
        <Button size="icon" variant="ghost" class="rounded-xl" :disabled="chatLoading">
          <ImageUp class="size-5" />
        </Button>
        <Input
          v-model="query"
          rel="askInput"
          :autofocus="props.mode === 'mini'"
          :placeholder="$t('chat.input.placeholder')"
          :disabled="chatLoading"
          :class="
            cn(
              'border-none px-4 pt-1 text-base shadow-none focus-visible:ring-transparent focus-visible:ring-offset-0',
              props.textAreaClass
            )
          "
          @keydown="handleSubmit"
        />

        <Button
          size="icon"
          :variant="query.trim().length > 0 ? 'default' : 'outline'"
          class="rounded-xl"
          :disabled="chatLoading || query.trim().length === 0"
          @click="handleSubmit"
        >
          <ArrowRight v-if="!chatLoading" class="size-5" />
          <Loader2 v-else class="size-5 animate-spin" />
        </Button>
      </div>
    </template>
  </div>
</template>
