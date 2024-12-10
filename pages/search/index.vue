<script lang="ts" setup>
import { toast } from "vue-sonner";

const route = useRoute();
const router = useRouter();
const query = route.query as { query: string; from?: string };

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
      router.push({
        path: localPath("/"),
      });
    }
  } catch (error) {
    toast.error("Search failed, please try again.");
    console.error(error);
    router.push({
      path: localPath("/"),
    });
  }
});
</script>

<template>
  <div class="flex h-full max-w-4xl flex-col px-4 md:mx-auto md:px-0">
    <!-- 问题 -->
    <div v-if="query.query" class="col-span-3 text-2xl font-bold">
      {{ query.query }}
    </div>
    <div class="flex flex-col gap-2">
      <Skeleton class="h-4 w-[250px]" />
      <Skeleton class="h-4 w-[200px]" />
      <Skeleton class="h-4 w-[280px]" />
    </div>
  </div>
</template>
