<script setup lang="ts">
import { ArrowRight, ImageUp, Loader2 } from "lucide-vue-next";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";

import { useChatStore } from "~/stores/chat";

const { t } = useI18n();
const router = useRouter();

const chatStore = useChatStore();

const { chatLoading, chatQuestion } = storeToRefs(chatStore);

async function handleSearch(event: KeyboardEvent | PointerEvent) {
  if (
    (event instanceof KeyboardEvent && !event.shiftKey && event.key === "Enter")
    || (event instanceof PointerEvent && event.type === "click")
  ) {
    chatLoading.value = true;
    try {
      const query = chatQuestion.value.trim();
      if (!query) {
        toast.error(t("toast.error.empty.title"), {
          description: t("toast.error.empty.description"),
        });

        chatLoading.value = false;
        return;
      }

      // 创建搜索记录
      const { error, data } = await useCsrfFetch("/api/chat/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (error.value != null || data.value === null) {
        toast.error(t("toast.error.base.title"), {
          description: t("toast.error.base.description", { action: "创建搜索记录" }),
        });
        throw new Error("创建搜索记录失败");
      }

      // 跳转到搜索详情页
      router.push({
        path: `/search/1234578`,
        query: { query },
      });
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
  <div class="min-h-full">
    <div class="container mx-auto max-w-3xl px-4 py-16">
      <!-- 搜索区域 -->
      <div class="mb-8">
        <h1 class="mb-2 text-4xl font-bold">
          <span class="bg-gradient-to-br from-primary/80 to-white bg-clip-text text-transparent">
            {{ $t("home.hello") }} Hu.Sir
          </span>
        </h1>
        <p class="text-lg text-gray-400">
          {{ $t("home.description") }}
        </p>
      </div>

      <div class="flex flex-col rounded-3xl border-2 border-gray-200 bg-muted">
        <Textarea
          v-model="chatQuestion"
          :placeholder="$t('home.search.placeholder')"
          class="h-fit max-h-52 resize-none rounded-3xl border-none bg-muted p-4 pb-2 text-base focus-visible:ring-transparent focus-visible:ring-offset-0"
          @keydown="handleSearch"
        />
        <div class="justify flex items-center justify-between gap-2 p-2">
          <Button size="icon" variant="outline" class="rounded-xl" :disabled="chatLoading">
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
    </div>
  </div>
</template>
