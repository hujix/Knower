<script setup lang="ts">
const userStore = useUserStore();

const { user } = storeToRefs(userStore);
</script>

<template>
  <div class="mx-auto mt-36 max-w-3xl">
    <!-- 搜索区域 -->
    <div class="mb-8">
      <h1 class="mb-2 text-4xl font-bold">
        <span class="text-primary"> {{ $t("home.hello") }} {{ user?.name || user?.email }} </span>
      </h1>
      <p class="text-lg text-gray-400">
        {{ $t("home.description") }}
      </p>
    </div>

    <InputBar class="mx-auto" />
  </div>
</template>
