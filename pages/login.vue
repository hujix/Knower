<script setup lang="ts">
import type { Database } from "~/types/supabase.type";
import { LoaderCircle } from "lucide-vue-next";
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
  <div class="h-screen w-full lg:grid lg:grid-cols-2">
    <div class="hidden bg-muted lg:block">
      <img
        src="https://www.shadcn-vue.com/placeholder.svg"
        alt="Image"
        width="1920"
        height="1080"
        class="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
      />
    </div>
    <div class="flex items-center justify-center py-12">
      <div class="mx-auto grid w-[350px] gap-6">
        <div class="grid gap-2 text-center">
          <h1 class="text-3xl font-bold">
            {{ $t("login.title") }}
          </h1>
          <p class="text-balance text-muted-foreground">
            {{ $t("login.description") }}
          </p>
        </div>
        <div class="grid gap-4">
          <div class="grid gap-2">
            <Label for="email">{{ $t("login.email") }}</Label>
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
              <Label for="password">{{ $t("login.password") }}</Label>
              <a href="/forgot-password" class="ml-auto inline-block text-sm underline">
                {{ $t("login.forgotPassword") }}
              </a>
            </div>
            <Input id="password" v-model="userPassword" type="password" required />
          </div>
          <Button type="submit" class="w-full" :disabled="isLoading" @click="loginWithEmail">
            <LoaderCircle v-if="isLoading" class="size-4 mr-2 animate-spin" />
            {{ $t("login.title") }}
          </Button>
          <div class="flex flex-row gap-2">
            <!-- <Button variant="outline" class="w-full" @click="loginWithGoogle">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="100"
                height="100"
                viewBox="0 0 48 48"
                class="mr-2 size-5"
              >
                <path
                  fill="#FFC107"
                  d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                />
                <path
                  fill="#4CAF50"
                  d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                />
              </svg>
              {{ $t("login.loginWithGoogle") }}
            </Button> -->
            <Button variant="outline" class="w-full" @click="loginWithGithub">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="100"
                height="100"
                viewBox="0 0 50 50"
                class="mr-2 size-5"
              >
                <path
                  d="M17.791,46.836C18.502,46.53,19,45.823,19,45v-5.4c0-0.197,0.016-0.402,0.041-0.61C19.027,38.994,19.014,38.997,19,39 c0,0-3,0-3.6,0c-1.5,0-2.8-0.6-3.4-1.8c-0.7-1.3-1-3.5-2.8-4.7C8.9,32.3,9.1,32,9.7,32c0.6,0.1,1.9,0.9,2.7,2c0.9,1.1,1.8,2,3.4,2 c2.487,0,3.82-0.125,4.622-0.555C21.356,34.056,22.649,33,24,33v-0.025c-5.668-0.182-9.289-2.066-10.975-4.975 c-3.665,0.042-6.856,0.405-8.677,0.707c-0.058-0.327-0.108-0.656-0.151-0.987c1.797-0.296,4.843-0.647,8.345-0.714 c-0.112-0.276-0.209-0.559-0.291-0.849c-3.511-0.178-6.541-0.039-8.187,0.097c-0.02-0.332-0.047-0.663-0.051-0.999 c1.649-0.135,4.597-0.27,8.018-0.111c-0.079-0.5-0.13-1.011-0.13-1.543c0-1.7,0.6-3.5,1.7-5c-0.5-1.7-1.2-5.3,0.2-6.6 c2.7,0,4.6,1.3,5.5,2.1C21,13.4,22.9,13,25,13s4,0.4,5.6,1.1c0.9-0.8,2.8-2.1,5.5-2.1c1.5,1.4,0.7,5,0.2,6.6c1.1,1.5,1.7,3.2,1.6,5 c0,0.484-0.045,0.951-0.11,1.409c3.499-0.172,6.527-0.034,8.204,0.102c-0.002,0.337-0.033,0.666-0.051,0.999 c-1.671-0.138-4.775-0.28-8.359-0.089c-0.089,0.336-0.197,0.663-0.325,0.98c3.546,0.046,6.665,0.389,8.548,0.689 c-0.043,0.332-0.093,0.661-0.151,0.987c-1.912-0.306-5.171-0.664-8.879-0.682C35.112,30.873,31.557,32.75,26,32.969V33 c2.6,0,5,3.9,5,6.6V45c0,0.823,0.498,1.53,1.209,1.836C41.37,43.804,48,35.164,48,25C48,12.318,37.683,2,25,2S2,12.318,2,25 C2,35.164,8.63,43.804,17.791,46.836z"
                />
              </svg>
              {{ $t("login.loginWithGithub") }}
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
