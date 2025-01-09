<script lang="ts" setup>
import { GripVertical } from "lucide-vue-next";
import { toast } from "vue-sonner";

const route = useRoute();
const router = useRouter();
const query = route.query as { query: string; from?: string };

const { t } = useI18n();
const localPath = useLocalePath();

const chatStore = useChatStore();

onMounted(async () => {
  try {
    if (query.query) {
      await chatStore.chat(null, query.query, (cid: string) => {
        router.push({
          path: `/search/${cid}`,
          query: {
            query: query.query,
            from: "search",
          },
        });
      });
    } else {
      navigateTo({
        path: localPath("/"),
      });
    }
  } catch (error) {
    toast.error(t("common.toast.searchError"));
    console.error(error);
    navigateTo({
      path: localPath("/"),
    });
  }
});
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col px-4 md:mx-auto md:px-0">
    <!-- 问题 -->
    <template v-if="query.query">
      <div class="col-span-3 text-2xl font-bold">
        <GripVertical class="mr-1 size-5 flex-none text-primary" />
        {{ query.query }}
      </div>
      <div class="flex flex-col gap-2">
        <Skeleton class="h-4 w-[250px]" />
        <Skeleton class="h-4 w-[200px]" />
        <Skeleton class="h-4 w-[280px]" />
      </div>
    </template>
  </div>
</template>
