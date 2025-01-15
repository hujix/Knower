<script lang="ts" setup>
import type { Database } from "~/types/supabase.type";
import { Monitor, Moon, Sun } from "lucide-vue-next";

const { locale, locales } = useI18n();
const user = useSupabaseUser();
const localePath = useLocalePath();

const chatStore = useChatStore();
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

async function logout() {
  const supabase = useSupabaseClient<Database>();
  const { error } = await supabase.auth.signOut();
  if (!error) {
    chatStore.reset();
    navigateTo(localePath("/"));
  }
}
</script>

<template>
  <div class="mx-auto px-4 lg:px-0 max-w-3xl">
    <div class="bg-gradient-to-t from-gray-100 to-transparent rounded-2xl p-5">
      <div class="flex mt-20 flex-row gap-2 items-center">
        <template v-if="user">
          <img
            :src="user.user_metadata.avatar_url || ''"
            :alt="user.user_metadata.name"
            class="size-32 rounded-xl"
          />
          <div class="flex flex-col">
            <h1 class="text-xl font-bold">
              {{ user.user_metadata.name }}
            </h1>
            <span class="text-muted-foreground">
              {{ user.email }}
            </span>
          </div>
        </template>
        <Button v-else class="text-xl mx-auto w-28 font-bold">
          {{ $t("layout.setting.profile.login") }}
        </Button>
      </div>
    </div>
    <h2 class="mt-10 mb-5 text-2xl font-bold">
      {{ $t("layout.setting.title") }}
    </h2>
    <div class="flex flex-col gap-10">
      <div class="flex flex-col gap-2">
        <h3 class="text-lg font-bold">
          {{ $t("layout.setting.system.language") }}
        </h3>
        <ToggleGroup
          type="single"
          variant="outline"
          class="grid grid-cols-2 md:grid-cols-4 gap-2"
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
      <hr />
      <Button v-if="user" variant="destructive" class="w-40 mx-auto" @click="logout">
        {{ $t("layout.setting.profile.logout") }}
      </Button>
    </div>
  </div>
</template>
