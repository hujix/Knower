<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";
import { ArrowRight, ImageUp, Loader2 } from "lucide-vue-next";
import { toast } from "vue-sonner";
import { useChatStore } from "~/stores/chat";

const props = defineProps<{
  class?: HTMLAttributes["class"];
  textAreaClass?: HTMLAttributes["class"];
}>();

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const chatStore = useChatStore();
const { chatLoading, chatQuestion } = storeToRefs(chatStore);

async function handleSubmit(event: KeyboardEvent | PointerEvent) {
  if (
    (event instanceof KeyboardEvent && !event.shiftKey && event.key === "Enter")
    || (event instanceof PointerEvent && event.type === "click")
  ) {
    event instanceof KeyboardEvent && event.preventDefault();
    chatLoading.value = true;

    try {
      if (!chatQuestion.value) {
        toast.error(t("toast.error.empty.title"), {
          description: t("toast.error.empty.description"),
        });
        chatLoading.value = false;
        return;
      }
      if (route.name !== "search-id") {
        const newConversationId = await chatStore.createConversation();
        await router.push({
          path: `/search/${newConversationId}`,
          query: {
            mode: "chat",
            query: chatQuestion.value,
          },
        });
      }

      await chatStore.chat();
    } catch (error) {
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
  <div :class="cn('flex flex-col rounded-3xl border-2 border-gray-200 bg-muted', props.class)">
    <Textarea
      v-model="chatQuestion"
      :placeholder="$t('chat.input.placeholder')"
      :class="
        cn(
          'max-h-9 min-h-9 resize-none rounded-3xl border-none bg-muted px-3 pt-1 text-base focus-visible:ring-transparent focus-visible:ring-offset-0 md:max-h-14 md:min-h-14 md:py-2',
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
        :variant="chatQuestion.trim().length > 0 ? 'default' : 'outline'"
        class="rounded-xl"
        :disabled="chatLoading || chatQuestion.trim().length === 0"
        @click="handleSubmit"
      >
        <ArrowRight v-if="!chatLoading" class="size-5" />
        <Loader2 v-else class="h-5 w-5 animate-spin" />
      </Button>
    </div>
  </div>
</template>
