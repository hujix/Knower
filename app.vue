<script setup lang="ts">
const colorMode = useColorMode();

const toasterTheme = computed(() => colorMode.value as "light" | "dark");
</script>

<template>
  <div class="font-['OPlusSans3'] scroll-smooth">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster
      :rich-colors="true"
      class="pointer-events-auto"
      :theme="toasterTheme"
      position="top-center"
    />
  </div>
</template>
