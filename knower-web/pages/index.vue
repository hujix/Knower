<script setup lang="ts">
import { ArrowRight, Loader2 } from "lucide-vue-next";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";

const { t } = useI18n();
const router = useRouter();

const searchLoading = ref(false);
const searchQuery = ref("");

async function handleSearch() {
  searchLoading.value = true;

  try {
    const query = searchQuery.value.trim();
    if (!query) {
      toast.error(t("toast.error.empty.title"), {
        description: t("toast.error.empty.description"),
      });
      return;
    }

    // 创建搜索记录
    const { error, data } = await useCsrfFetch("/api/search/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!error.value || data.value === null) {
      toast.error(t("toast.error.base.title"), {
        description: t("toast.error.base.description", { action: "创建搜索记录" }),
      });
      throw new Error("创建搜索记录失败");
    }

    toast.success(t("toast.success.title"), {
      description: t("toast.success.description"),
    });

    // 跳转到搜索详情页
    router.push({
      path: `/search/${data.value.search_id}`,
      query: { query },
    });
  } catch (error) {
    toast.dismiss("search-loading");
    if (error instanceof TypeError) {
      toast.error(t("toast.error.network.title"), {
        description: t("toast.error.network.description"),
        action: {
          label: t("toast.error.network.action"),
          onClick: () => handleSearch(),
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
    searchLoading.value = false;
  }
}
</script>

<template>
  <div class="min-h-full">
    <div class="container mx-auto max-w-3xl px-4 py-16">
      <!-- 搜索区域 -->
      <div class="mb-12">
        <h1 class="mb-2 text-4xl font-bold">
          <span class="bg-gradient-to-br from-primary/80 to-white bg-clip-text text-transparent">
            {{ $t("home.hello") }} Hu.Sir
          </span>
        </h1>
        <p class="text-lg text-gray-400">
          {{ $t("home.description") }}
        </p>
      </div>

      <div class="flex w-full flex-row rounded-3xl border-2 border-gray-200 bg-muted p-2 py-3">
        <Textarea
          v-model="searchQuery"
          :placeholder="$t('home.search.placeholder')"
          class="max-h-32 resize-none border-none bg-muted text-base focus-visible:ring-transparent focus-visible:ring-offset-0"
          @keyup.enter="handleSearch"
        />
        <Button
          v-show="searchQuery.trim()"
          size="icon"
          class="rounded-xl"
          :disabled="searchLoading"
          @click="handleSearch"
        >
          <ArrowRight v-if="!searchLoading" class="size-5" />
          <Loader2 v-else class="h-5 w-5 animate-spin" />
        </Button>
      </div>
    </div>
  </div>
</template>
