<script setup lang="ts">
import { toast } from "vue-sonner";

const chatStore = useChatStore();
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();

onMounted(async () => {
  try {
    const user = useSupabaseUser();
    if (user.value) {
      const { data, error } = await useCsrfFetch("/api/v1/search/conversation", {
        method: "GET",
        key: `conversations:${new Date().getHours()}`,
      });
      if (error.value) {
        console.error(error.value);
      }
      if (data.value?.code === 200) {
        await chatStore.setConversations(data.value?.data || []);
      } else if (data.value?.code === 401) {
        router.replace(localePath("/login"));
      } else {
        toast.error(t("common.toast.networkError"));
      }
    }
  } catch (error) {
    console.error(error);
  }
});
</script>

<template>
  <div class="mx-auto mt-[40%] md:mt-[20%] max-w-3xl">
    <div class="mb-4 md:mb-8 text-center">
      <div class="flex flex-row items-center justify-center gap-2">
        <h1 class="mb-2 text-3xl md:text-4xl font-bold">
          <span class="text-primary">
            {{ $t("layout.home.hello") }}
          </span>
        </h1>
        <img alt="hand" src="~/assets/images/hand.png" class="size-8 md:size-10" />
      </div>
      <p class="text-base md:text-lg text-gray-400">
        {{ $t("layout.home.greet") }}
      </p>
    </div>
    <div class="px-4">
      <InputBar class="mx-auto" />
    </div>
  </div>
</template>
