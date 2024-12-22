<template>
  <div class="font-['OPlusSans3'] scroll-smooth">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster :rich-colors="true" class="pointer-events-auto" position="bottom-center" />
  </div>
</template>
