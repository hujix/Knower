<template>
  <div class="font-['OPlusSans3']">
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster :rich-colors="true" class="pointer-events-auto" position="bottom-center" />
  </div>
</template>
