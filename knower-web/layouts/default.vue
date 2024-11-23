<script setup lang="ts">
import {
  AudioWaveform,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  History,
  LogOut,
  Moon,
  Sparkles,
  Sun,
} from "lucide-vue-next";
import { ref } from "vue";

const colorMode = useColorMode();

function toggleColorMode() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}

const user = ref({
  name: "shadcn",
  email: "m@example.com",
  avatar: "/avatars/shadcn.jpg",
});

const chatHistory = ref([
  {
    title: "histry 001",
    url: "#",
  },
  {
    title: "histry 002",
    url: "#",
  },
  {
    title: "histry 003",
    url: "#",
  },
  {
    title: "histry 004",
    url: "#",
  },
  {
    title: "histry 005",
    url: "#",
  },
  {
    title: "histry 006",
    url: "#",
  },
  {
    title: "histry 007",
    url: "#",
  },
  {
    title: "histry 008",
    url: "#",
  },
]);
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
                class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
              >
                <AudioWaveform class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="font-semibold">{{ $t("layout.header.title") }}</span>
                <span class="truncate text-xs">{{ $t("layout.header.subtitle") }}</span>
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
                  <SidebarMenuButton tooltip="搜索记录">
                    <History />
                    <span>{{ $t("layout.sidebar.history") }}</span>
                    <ChevronRight
                      class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                    />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <ScrollArea class="h-44">
                      <SidebarMenuSubItem v-for="subItem in chatHistory" :key="subItem.title">
                        <SidebarMenuSubButton as-child>
                          <a :href="subItem.url">
                            <span>{{ subItem.title }}</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </ScrollArea>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <SidebarMenuButton
                  size="lg"
                  class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar class="h-8 w-8 rounded-lg">
                    <AvatarImage :src="user.avatar" :alt="user.name" />
                    <AvatarFallback class="rounded-lg">
                      CN
                    </AvatarFallback>
                  </Avatar>
                  <div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-semibold">{{ user.name }}</span>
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
                      <AvatarImage :src="user.avatar" :alt="user.name" />
                      <AvatarFallback class="rounded-lg">
                        CN
                      </AvatarFallback>
                    </Avatar>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-semibold">{{ user.name }}</span>
                      <span class="truncate text-xs">{{ user.email }}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Sparkles />
                    {{ $t("layout.profile.subscribe") }}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <CreditCard />
                    {{ $t("layout.profile.billing") }}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem class="text-red-500 hover:bg-red-200">
                  <LogOut />
                  {{ $t("layout.profile.logout") }}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <SidebarInset class="flex h-screen flex-col">
      <header
        class="sticky top-0 flex h-12 shrink-0 items-center justify-between gap-2 bg-background/95 px-4 backdrop-blur transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 supports-[backdrop-filter]:bg-background/60"
      >
        <SidebarTrigger class="-ml-1 size-4" />
        <Button size="icon" variant="ghost" class="size-7" @click="toggleColorMode">
          <Sun v-if="colorMode.value === 'light'" class="size-4" />
          <Moon v-else class="size-4" />
        </Button>
      </header>
      <main class="flex-1 py-2">
        <slot />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
