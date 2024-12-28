<script setup lang="ts">
import { Toaster } from "vue-sonner";

const colorMode = useColorMode();
const toasterTheme = computed(() => colorMode.value as "light" | "dark");

const { t } = useI18n();

useSeoMeta({
  title: t("meta.title"),
  description: t("meta.description"),
});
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
