<script setup lang="ts">
import {
  ChevronRight,
  Ghost,
  History,
  Moon,
  MoreHorizontal,
  Paperclip,
  Settings2,
  Sun,
  Trash2,
  User,
} from "lucide-vue-next";

import { toast } from "vue-sonner";

const { t } = useI18n();
const route = useRoute();

const conversationId = computed(() => route.params.id as string);
const colorMode = useColorMode();
const localePath = useLocalePath();

const user = useSupabaseUser();
const chatStore = useChatStore();
function toggleColorMode() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}

const conversationTitle = computed(() => {
  if (conversationId.value === undefined) {
    return "";
  }
  return chatStore.conversations[conversationId.value]?.title ?? t("search.step.newChat");
});

watch(conversationTitle, () => {
  useSeoMeta({
    title:
      conversationTitle.value.length > 0 ?
        `${conversationTitle.value} - ${t("meta.title")}` :
          t("meta.title"),
  });
});

async function deleteConversation(cid: string) {
  if (user.value) {
    const { data, error } = await useCsrfFetch(`/api/v1/search/conversation/${cid}`, {
      method: "DELETE",
      key: cid,
      keepalive: false,
    });
    if (error.value) {
      toast.error(t("common.toast.networkError"));
      return;
    }
    if (data.value?.code === 200) {
      toast.success(t("common.toast.deleteSuccess"));
      chatStore.deleteConversation(cid);
    } else if (data.value?.code === 401) {
      toast.error(t("common.toast.unauthorized"));
    } else if (data.value?.code === 400) {
      toast.error(t("common.toast.paramError"));
    } else {
      toast.error(t("common.toast.unknownError"));
    }
  } else {
    chatStore.deleteConversation(cid);
  }
}
</script>

<template>
  <SidebarProvider :default-open="false">
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              @click="$router.push(localePath('/'))"
            >
              <div
                class="flex aspect-square size-8 items-center bg-muted justify-center rounded-lg text-sidebar-primary-foreground"
              >
                <img src="/logo.webp" class="size-4" :alt="$t('meta.title')" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="font-semibold">{{ $t("meta.title") }}</span>
                <span class="truncate text-xs">{{ $t("meta.description") }}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <Collapsible as-child :default-open="true" class="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger as-child>
                  <SidebarMenuButton :tooltip="$t('layout.sidebar.history')">
                    <History />
                    <span>{{ $t("layout.sidebar.history") }}</span>
                    <ChevronRight
                      class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                    />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <ScrollArea class="h-60">
                      <template v-if="chatStore.sortedConversations.length > 0">
                        <SidebarMenuSubItem
                          v-for="conversation in chatStore.sortedConversations"
                          :key="conversation.cid"
                        >
                          <SidebarMenuSubButton class="flex items-center flex-row group/menu-sub">
                            <NuxtLink
                              :to="localePath(`/search/${conversation.cid}?from=history`)"
                              class="w-full text-nowrap truncate cursor-pointer"
                            >
                              <span>{{ conversation.title }}</span>
                            </NuxtLink>
                            <DropdownMenu as-child>
                              <DropdownMenuTrigger as-child>
                                <SidebarMenuAction
                                  class="opacity-0 group-hover/menu-sub:opacity-100 transition-opacity"
                                >
                                  <MoreHorizontal />
                                </SidebarMenuAction>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                class="w-16 rounded-lg"
                                side="bottom"
                                align="start"
                              >
                                <DropdownMenuItem
                                  class="cursor-pointer"
                                  @select="deleteConversation(conversation.cid)"
                                >
                                  <Trash2 class="text-red-500 size-4" />
                                  <span>{{ $t("layout.sidebar.options.delete") }}</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </template>
                      <SidebarMenuSubItem v-else>
                        <SidebarMenuSubButton as-child>
                          <div class="flex items-center gap-1 text-muted-foreground">
                            <Ghost class="size-4" />
                            <span>{{ $t("layout.sidebar.noHistory") }}</span>
                          </div>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </ScrollArea>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton as-child :tooltip="$t('layout.sidebar.setting')">
                <a :href="localePath('/profile')">
                  <Settings2 />
                  <span>{{ $t("layout.sidebar.setting") }}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton as-child :tooltip="$t('layout.sidebar.about')">
                <a :href="localePath('/about')">
                  <Paperclip />
                  <span>{{ $t("layout.sidebar.about") }}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              v-if="user"
              size="lg"
              class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              @click="$router.push(localePath('/profile'))"
            >
              <Avatar class="h-8 w-8 rounded-lg">
                <AvatarImage :src="user.user_metadata.avatar_url || ''" :alt="user.email" />
                <AvatarFallback class="rounded-lg">
                  {{ user.user_metadata.display_name?.slice(0, 2) || user.email?.slice(0, 2) }}
                </AvatarFallback>
              </Avatar>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">
                  {{ user.user_metadata.name }}
                </span>
                <span class="truncate text-xs">{{ user.email }}</span>
              </div>
            </SidebarMenuButton>
            <SidebarMenuButton
              v-else
              :tooltip="$t('layout.setting.profile.login')"
              @click="$router.push(localePath('/login'))"
            >
              <User class="size-4" />
              <span>{{ $t("layout.setting.profile.login") }}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <SidebarInset>
      <header
        class="sticky top-0 z-10 flex h-12 w-full shrink-0 items-center justify-between gap-2 bg-background/50 px-2 backdrop-blur-lg transition-[width,height] ease-linear"
      >
        <ClientOnly>
          <Button size="icon" variant="ghost">
            <SidebarTrigger class="size-4" />
          </Button>
          <NuxtLink :to="localePath('/')" class="md:hidden flex items-center gap-2">
            <img src="/logo.webp" class="size-4" :alt="$t('meta.title')" />
            <span class="font-semibold">{{ $t("meta.title") }}</span>
          </NuxtLink>
          <span class="hidden md:block flex-1 text-center text-sm">
            {{ conversationTitle }}
          </span>
          <Button size="icon" variant="ghost" @click="toggleColorMode">
            <Sun v-if="colorMode.value === 'light'" class="size-4" />
            <Moon v-else class="size-4" />
          </Button>
        </ClientOnly>
      </header>
      <div class="w-screen md:max-w-3xl lg:max-w-4xl mx-auto">
        <slot />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
