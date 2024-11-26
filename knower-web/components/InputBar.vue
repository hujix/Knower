<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";
import { ArrowRight, ImageUp, Loader2 } from "lucide-vue-next";
import { useRouter } from "vue-router";

import { toast } from "vue-sonner";
import { useChatStore } from "~/stores/chat";

const props = defineProps<{
  class?: HTMLAttributes["class"];
  textAreaClass?: HTMLAttributes["class"];
}>();
const { t } = useI18n();
const router = useRouter();

const chatStore = useChatStore();

const { chatLoading, chatQuestion } = storeToRefs(chatStore);

const route = useRoute();

const searchId = ref(route.params.id as string);

async function createSearchRecord() {
  // 创建搜索记录
  const { error, data } = await useCsrfFetch("/api/chat/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: chatQuestion.value }),
  });

  if (error.value != null || data.value === null) {
    toast.error(t("toast.error.base.title"), {
      description: t("toast.error.base.description", { action: "创建搜索记录" }),
    });
    throw new Error("创建搜索记录失败");
  }
  // 跳转到搜索详情页
  router.push({
    path: `/search/${data.value.search_id}`,
    query: { query: chatQuestion.value },
  });
}

async function handleSearch(event: KeyboardEvent | PointerEvent) {
  if (
    (event instanceof KeyboardEvent && !event.shiftKey && event.key === "Enter")
    || (event instanceof PointerEvent && event.type === "click")
  ) {
    chatLoading.value = true;
    try {
      if (!chatQuestion.value) {
        toast.error(t("toast.error.empty.title"), {
          description: t("toast.error.empty.description"),
        });

        chatLoading.value = false;
        return;
      }

      if (!searchId.value) {
        await createSearchRecord();
      } else if (chatQuestion.value.trim().length > 0) {
        await chatStore.chat();
      }
    } catch (error) {
      if (error instanceof TypeError) {
        toast.error(t("toast.error.network.title"), {
          description: t("toast.error.network.description"),
          action: {
            label: t("toast.error.network.action"),
            onClick: () =>
              handleSearch(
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
      chatLoading.value = false;
    }
  }
}
</script>

<template>
  <div :class="cn('flex flex-col rounded-3xl border-2 border-gray-200 bg-muted', props.class)">
    <Textarea
      v-model="chatQuestion"
      :placeholder="$t('home.search.placeholder')"
      :class="
        cn(
          'max-h-9 min-h-9 resize-none rounded-3xl border-none bg-muted px-3 pt-1 text-base focus-visible:ring-transparent focus-visible:ring-offset-0 md:max-h-14 md:min-h-14 md:py-2',
          props.textAreaClass
        )
      "
      @keydown="handleSearch"
    />

    <!-- <div
      contenteditable="true"
      :class="
        cn(
          'h-14 border-0 border-none bg-muted px-3 text-base focus:outline-none focus-visible:border-none',
          props.textAreaClass
        )
      "
      @keydown="handleSearch"
    >
      {{ chatQuestion }}
      <span v-if="!chatQuestion" class="text-gray-400">{{ $t("home.search.placeholder") }}</span>
    </div> -->
    <div class="justify flex items-center justify-between gap-2 p-2">
      <Button size="icon" variant="ghost" class="rounded-xl" :disabled="chatLoading">
        <ImageUp class="size-5" />
      </Button>
      <Button
        size="icon"
        :variant="chatQuestion.trim().length > 0 ? 'default' : 'outline'"
        class="rounded-xl"
        :disabled="chatLoading || chatQuestion.trim().length === 0"
        @click="handleSearch"
      >
        <ArrowRight v-if="!chatLoading" class="size-5" />
        <Loader2 v-else class="h-5 w-5 animate-spin" />
      </Button>
    </div>
  </div>
</template>
