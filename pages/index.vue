<script setup lang="ts">
const userStore = useUserStore();

const { user } = storeToRefs(userStore);
</script>

<template>
  <div class="mx-auto mt-36 max-w-3xl">
    <!-- 搜索区域 -->
    <div class="mb-8 text-center">
      <div class="flex flex-row items-center justify-center gap-2">
        <h1 class="mb-2 text-4xl font-bold">
          <span class="text-primary">
            {{ $t("layout.home.hello") }} {{ user?.name || user?.email }}
          </span>
        </h1>
        <img alt="hand" src="~/assets/images/hand.png" class="size-10" />
      </div>
      <p class="text-lg text-gray-400">
        {{ $t("layout.home.greet") }}
      </p>
    </div>
    <InputBar class="mx-auto" />
  </div>
</template>
