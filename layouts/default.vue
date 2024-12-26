<script setup lang="ts">
import {
  AudioWaveform,
  BadgeCheck,
  Bell,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  Ghost,
  History,
  LogOut,
  Moon,
  Settings2,
  Sparkles,
  Sun,
  User,
} from "lucide-vue-next";
import { toast } from "vue-sonner";

const colorMode = useColorMode();

const localePath = useLocalePath();

const user = useSupabaseUser();

const chatStore = useChatStore();

const conversations = computed(() =>
  Object.values(chatStore.conversations).sort((a, b) => b.updated_at.localeCompare(a.updated_at))
);

onMounted(async () => {
  try {
    const response = await $fetch("/api/v1/login");
    console.error(response);
  } catch (error: any) {
    toast.error(error.message);
  }
});

function toggleColorMode() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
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
            >
              <div
                class="flex aspect-square size-8 items-center bg-muted justify-center rounded-lg text-sidebar-primary-foreground"
              >
                <AudioWaveform class="size-4 text-primary" />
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
                    <ScrollArea class="max-h-52" :class="{ 'h-44': conversations.length > 5 }">
                      <template v-if="conversations.length > 0">
                        <SidebarMenuSubItem
                          v-for="conversation in conversations"
                          :key="conversation.cid"
                        >
                          <SidebarMenuSubButton as-child>
                            <a :href="localePath(`/search/${conversation.cid}`)">
                              <span>{{ conversation.title }}</span>
                            </a>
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
                <a :href="localePath('/setting')">
                  <Settings2 />
                  <span>{{ $t("layout.sidebar.setting") }}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu v-if="user">
              <DropdownMenuTrigger as-child>
                <SidebarMenuButton
                  size="lg"
                  class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar class="h-8 w-8 rounded-lg">
                    <AvatarImage :src="user.user_metadata.avatar || ''" :alt="user?.email" />
                    <AvatarFallback class="rounded-lg">
                      {{ user.user_metadata.display_name.slice(0, 2) || user.email?.slice(0, 2) }}
                    </AvatarFallback>
                  </Avatar>
                  <div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-semibold">
                      {{ user.user_metadata.display_name }}
                    </span>
                    <span class="truncate text-xs">{{ user.email }}</span>
                  </div>
                  <ChevronsUpDown class="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                class="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                :side-offset="4"
              >
                <DropdownMenuLabel class="p-0 font-normal">
                  <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar class="h-8 w-8 rounded-lg">
                      <AvatarImage :src="user.user_metadata.avatar || ''" :alt="user!.email" />
                      <AvatarFallback class="rounded-lg">
                        {{ user.user_metadata.display_name.slice(0, 2) || user.email?.slice(0, 2) }}
                      </AvatarFallback>
                    </Avatar>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-semibold">
                        {{ user.user_metadata.display_name }}
                      </span>
                      <span class="truncate text-xs">{{ user.email }}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Sparkles />
                    Upgrade to Pro
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <BadgeCheck />
                    Account
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <CreditCard />
                    Billing
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Bell />
                    Notifications
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <LogOut />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <SidebarMenuButton v-else as-child :tooltip="$t('layout.profile.login')">
              <a :href="localePath('/login')">
                <User class="size-4" />
                <span>{{ $t("layout.profile.login") }}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <SidebarInset>
      <ScrollArea class="h-screen">
        <header
          class="sticky top-0 z-10 flex h-12 w-full shrink-0 items-center justify-between gap-2 bg-background/50 px-2 backdrop-blur-lg transition-[width,height] ease-linear"
        >
          <Button size="icon" variant="ghost">
            <SidebarTrigger class="size-4" />
          </Button>
          <Button size="icon" variant="ghost" @click="toggleColorMode">
            <Sun v-if="colorMode.value === 'light'" class="size-4" />
            <Moon v-else class="size-4" />
          </Button>
        </header>
        <div class="flex-1">
          <slot />
        </div>
      </ScrollArea>
    </SidebarInset>
  </SidebarProvider>
</template>
