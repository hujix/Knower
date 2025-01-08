<script lang="ts" setup>
import { Monitor, Moon, Sun } from "lucide-vue-next";

const { locale, locales } = useI18n();

const colorMode = useColorMode();
const { setLocale } = useI18n();

const themes = reactive([
  {
    value: "light",
    icon: Sun,
  },
  {
    value: "dark",
    icon: Moon,
  },
  {
    value: "system",
    icon: Monitor,
  },
]);
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <h2 class="mt-10 mb-5 text-2xl font-bold">
      {{ $t("layout.setting.title") }}
    </h2>
    <ClientOnly fallback-tag="div">
      <Tabs default-value="system" class="flex flex-row gap-10">
        <TabsList class="grid w-40 grid-cols-1 h-fit">
          <TabsTrigger value="system">
            {{ $t("layout.setting.system.title") }}
          </TabsTrigger>
          <TabsTrigger value="profile">
            {{ $t("layout.setting.profile.title") }}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="system" class="flex flex-col gap-8">
          <div class="flex flex-col gap-2">
            <h3 class="text-lg font-bold">
              {{ $t("layout.setting.system.language") }}
            </h3>
            <ToggleGroup
              type="single"
              variant="outline"
              class="justify-start"
              :default-value="locale"
            >
              <ToggleGroupItem
                v-for="loc in locales"
                :key="loc.code"
                :disabled="loc.code === locale"
                :value="loc.code"
                @click="setLocale(loc.code)"
              >
                {{ loc.name ?? loc.code }}
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div class="flex flex-col gap-2">
            <h3 class="text-lg font-bold">
              {{ $t("layout.setting.system.theme") }}
            </h3>
            <ToggleGroup
              type="single"
              variant="outline"
              class="justify-start"
              :default-value="colorMode.value"
            >
              <ToggleGroupItem
                v-for="theme in themes"
                :key="theme.value"
                :disabled="theme.value === colorMode.value"
                :value="theme.value"
                @click="colorMode.preference = theme.value"
              >
                <component :is="theme.icon" class="size-4" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </TabsContent>
        <TabsContent value="profile" class="flex flex-col gap-8">
          <div class="flex flex-col gap-2">
            <h3 class="text-lg font-bold">
              {{ $t("layout.setting.profile.login") }}
            </h3>
          </div>
        </TabsContent>
      </Tabs>
    </ClientOnly>
  </div>
</template>
