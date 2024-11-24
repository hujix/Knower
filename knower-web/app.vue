<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <Toaster class="pointer-events-auto" position="bottom-center" />
</template>

<style>
pre {
  @apply my-2 overflow-x-auto rounded-lg p-2;
}
</style>
