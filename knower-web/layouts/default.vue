<script setup lang="ts">
import {
  AudioWaveform,
  Cloud,
  CreditCard,
  Github,
  History,
  Keyboard,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  PlusCircle,
  Settings,
  Sun,
  User,
  UserPlus,
  Users,
} from "lucide-vue-next";

import { toast } from "vue-sonner";

const colorMode = useColorMode();

const localePath = useLocalePath();

const userStore = useUserStore();

const { user } = storeToRefs(userStore);

onMounted(async () => {
  try {
    await userStore.fetchUser();
  } catch (error: any) {
    toast.error(error.message);
  }
});

function toggleColorMode() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}
</script>

<template>
  <div class="flex h-screen flex-col">
    <header
      class="fixed left-0 right-0 top-0 z-50 flex h-12 shrink-0 items-center justify-between gap-2 bg-background/95 px-2 backdrop-blur transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 supports-[backdrop-filter]:bg-background/60 md:px-12 lg:px-60"
    >
      <div class="flex items-center gap-2 text-nowrap">
        <NuxtLink :to="localePath('/')" class="flex flex-nowrap items-center gap-2">
          <AudioWaveform class="size-5 text-primary" />
          {{ $t("layout.header.title") }}
        </NuxtLink>
        <NuxtLink
          :to="localePath('/history')"
          class="hidden flex-nowrap items-center gap-2 md:flex"
        >
          <History class="size-4" />
          {{ $t("layout.sidebar.history") }}
        </NuxtLink>
      </div>
      <div class="flex items-center gap-2">
        <Button size="icon" variant="ghost" @click="toggleColorMode">
          <Sun v-if="colorMode.value === 'light'" class="size-4" />
          <Moon v-else class="size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Avatar class="size-8 cursor-pointer">
              <AvatarImage :src="user?.avatar || ''" :alt="user?.email || ''" />
              <AvatarFallback>
                {{ user?.name?.slice(0, 2) || user?.email?.slice(0, 2) }}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="w-56">
            <DropdownMenuLabel>
              {{ user?.name || user?.email }}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <User class="mr-2 h-4 w-4" />
                <span>Profile</span>
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCard class="mr-2 h-4 w-4" />
                <span>Billing</span>
                <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings class="mr-2 h-4 w-4" />
                <span>Settings</span>
                <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Keyboard class="mr-2 h-4 w-4" />
                <span>Keyboard shortcuts</span>
                <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Users class="mr-2 h-4 w-4" />
                <span>Team</span>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <UserPlus class="mr-2 h-4 w-4" />
                  <span>Invite users</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>
                      <Mail class="mr-2 h-4 w-4" />
                      <span>Email</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MessageSquare class="mr-2 h-4 w-4" />
                      <span>Message</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <PlusCircle class="mr-2 h-4 w-4" />
                      <span>More...</span>
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuItem>
                <Plus class="mr-2 h-4 w-4" />
                <span>New Team</span>
                <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Github class="mr-2 h-4 w-4" />
              <span>GitHub</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <LifeBuoy class="mr-2 h-4 w-4" />
              <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <Cloud class="mr-2 h-4 w-4" />
              <span>API</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem class="text-red-500 hover:bg-red-500/10">
              <LogOut class="mr-2 h-4 w-4" />
              <span>Log out</span>
              <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
    <main class="mt-12 h-[calc(100vh-3rem)] flex-1">
      <slot />
    </main>
  </div>
</template>
