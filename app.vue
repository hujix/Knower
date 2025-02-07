<script setup lang="ts">
import { Analytics } from "@vercel/analytics/nuxt";
import { SpeedInsights } from "@vercel/speed-insights/nuxt";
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
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <Toaster rich-colors class="pointer-events-auto" :theme="toasterTheme" position="top-center" />
  <Analytics />
  <SpeedInsights />
</template>
