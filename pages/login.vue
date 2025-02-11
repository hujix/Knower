<script setup lang="ts">
import type { Database } from "~/types/supabase.type";
import { LoaderCircle, Moon, Sun } from "lucide-vue-next";
import { toast } from "vue-sonner";

definePageMeta({
  layout: false,
});

const router = useRouter();
const localePath = useLocalePath();
const { t } = useI18n();

const userEmail = ref("");
const userPassword = ref("");

const isLoading = ref(false);

const user = useSupabaseUser();

const colorMode = useColorMode();

function toggleColorMode() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark";
}

onMounted(() => {
  if (user.value) {
    isLoading.value = true;
    toast.success(t("login.toast.alreadyLogin"));
    router.replace(localePath("/"));
  }
});

async function loginWithEmail() {
  isLoading.value = true;
  try {
    if (!userEmail.value.trim() || !userPassword.value.trim()) {
      toast.error(t("login.toast.emptyEmailOrPassword"));
      return;
    }
    if (!/^[\w.%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(userEmail.value.trim())) {
      toast.error(t("login.toast.invalidEmail"));
      return;
    }
    const { data, error } = await useCsrfFetch("/api/v1/auth/login", {
      method: "POST",
      body: {
        provider: "password",
        email: userEmail.value,
        password: userPassword.value,
      },
    });
    if (error.value) {
      toast.error(t("login.toast.networkError"));
      return;
    }

    if (data.value?.code === "invalid_credentials") {
      toast.error(t("login.toast.invalidEmailOrPassword"));
    } else if (data.value?.code === "account_required") {
      toast.error(t("login.toast.emptyEmailOrPassword"));
    } else if (data.value?.code === "invalid_email") {
      toast.error(t("login.toast.invalidEmail"));
    } else if (typeof data.value?.code === "string" && data.value.code.startsWith("user_")) {
      toast.success(t("login.toast.loginSuccess"));
      await router.replace(localePath("/"));
    } else {
      toast.error(t("login.toast.unknownError"), {
        action: {
          // label: t("toast.error.unknown.action"),
          // onClick: () => console.error(error),
        },
      });
    }
  } finally {
    isLoading.value = false;
  }
}

const supabase = useSupabaseClient<Database>();

async function loginWithGithub() {
  isLoading.value = true;
  try {
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: localePath("/"),
      },
    });
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col h-screen w-screen bg-background">
    <header class="flex h-12 w-full items-center bg-transparent justify-between gap-2 px-10">
      <NuxtLink :to="localePath('/')" class="flex items-center gap-2">
        <img src="/logo.webp" class="size-5" :alt="$t('meta.title')" />
        <span>{{ $t("meta.title") }}</span>
      </NuxtLink>
      <Button size="icon" variant="ghost" @click="toggleColorMode">
        <Sun v-if="colorMode.value === 'light'" class="size-4" />
        <Moon v-else class="size-4" />
      </Button>
    </header>
    <div class="flex items-center justify-center py-12">
      <div class="mx-auto grid w-[350px] gap-6">
        <div class="grid gap-2 text-center">
          <h1 class="text-3xl font-bold">
            {{ $t("login.title") }}
          </h1>
          <p v-if="false" class="text-balance text-muted-foreground">
            {{ $t("login.description") }}
          </p>
        </div>
        <div v-if="false" class="grid gap-4">
          <div class="grid gap-2">
            <Label for="email">
              {{ $t("login.email") }}
            </Label>
            <Input
              id="email"
              v-model="userEmail"
              type="email"
              placeholder="m@example.com"
              required
            />
          </div>
          <div class="grid gap-2">
            <div class="flex items-center">
              <Label for="password">
                {{ $t("login.password") }}
              </Label>
              <a href="/forgot-password" class="ml-auto inline-block text-sm underline">
                {{ $t("login.forgotPassword") }}
              </a>
            </div>
            <Input id="password" type="password" required />
          </div>
          <Button type="submit" class="w-full" :disabled="isLoading" @click="loginWithEmail">
            <LoaderCircle v-if="isLoading" class="size-4 mr-2 animate-spin" />
            {{ $t("login.title") }}
          </Button>
        </div>
        <Button v-if="false" variant="outline" class="flex flex-row items-center gap-2">
          <svg
            height="1em"
            style="flex: none; line-height: 1"
            viewBox="0 0 24 24"
            width="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Google</title>
            <path
              d="M23 12.245c0-.905-.075-1.565-.236-2.25h-10.54v4.083h6.186c-.124 1.014-.797 2.542-2.294 3.569l-.021.136 3.332 2.53.23.022C21.779 18.417 23 15.593 23 12.245z"
              fill="#4285F4"
            />
            <path
              d="M12.225 23c3.03 0 5.574-.978 7.433-2.665l-3.542-2.688c-.948.648-2.22 1.1-3.891 1.1a6.745 6.745 0 01-6.386-4.572l-.132.011-3.465 2.628-.045.124C4.043 20.531 7.835 23 12.225 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.175A6.65 6.65 0 015.463 12c0-.758.138-1.491.361-2.175l-.006-.147-3.508-2.67-.115.054A10.831 10.831 0 001 12c0 1.772.436 3.447 1.197 4.938l3.642-2.763z"
              fill="#FBBC05"
            />
            <path
              d="M12.225 5.253c2.108 0 3.529.892 4.34 1.638l3.167-3.031C17.787 2.088 15.255 1 12.225 1 7.834 1 4.043 3.469 2.197 7.062l3.63 2.763a6.77 6.77 0 016.398-4.572z"
              fill="#EB4335"
            />
          </svg>

          {{ $t("login.loginWithGoogle") }}
        </Button>
        <Button variant="outline" class="flex flex-row items-center gap-2" @click="loginWithGithub">
          <svg
            fill="currentColor"
            fill-rule="evenodd"
            height="1em"
            style="flex: none; line-height: 1"
            viewBox="0 0 24 24"
            width="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Github</title>
            <path
              d="M12 0c6.63 0 12 5.276 12 11.79-.001 5.067-3.29 9.567-8.175 11.187-.6.118-.825-.25-.825-.56 0-.398.015-1.665.015-3.242 0-1.105-.375-1.813-.81-2.181 2.67-.295 5.475-1.297 5.475-5.822 0-1.297-.465-2.344-1.23-3.169.12-.295.54-1.503-.12-3.125 0 0-1.005-.324-3.3 1.209a11.32 11.32 0 00-3-.398c-1.02 0-2.04.133-3 .398-2.295-1.518-3.3-1.209-3.3-1.209-.66 1.622-.24 2.83-.12 3.125-.765.825-1.23 1.887-1.23 3.169 0 4.51 2.79 5.527 5.46 5.822-.345.294-.66.81-.765 1.577-.69.31-2.415.81-3.495-.973-.225-.354-.9-1.223-1.845-1.209-1.005.015-.405.56.015.781.51.28 1.095 1.327 1.23 1.666.24.663 1.02 1.93 4.035 1.385 0 .988.015 1.916.015 2.196 0 .31-.225.664-.825.56C3.303 21.374-.003 16.867 0 11.791 0 5.276 5.37 0 12 0z"
            />
          </svg>

          {{ $t("login.loginWithGithub") }}
        </Button>
      </div>
    </div>
  </div>
</template>
