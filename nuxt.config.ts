// https://nuxt.com/docs/api/configuration/nuxt-config

import process from "node:process";

export default defineNuxtConfig({
  devtools: { enabled: true },
  ssr: true,
  modules: [
    "@pinia/nuxt",
    "pinia-plugin-persistedstate/nuxt",
    "@nuxtjs/tailwindcss",
    "@nuxt/eslint",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
    "@nuxtjs/i18n",
    "nuxt-security",
    "nuxt-csurf",
    "@nuxtjs/supabase",
  ],
  css: ["highlight.js/styles/atom-one-dark.min.css"],
  app: {
    layoutTransition: { name: "layout", mode: "out-in" },
    pageTransition: { name: "page", mode: "out-in" },
  },
  compatibilityDate: "2024-11-02",

  runtimeConfig: {
    public: {},
    private: {
      apiBaseUrl: process.env.NUXT_API_BASE_URL,
      llmProvider: process.env.NUXT_LLM_PROVIDER,
      llmBaseUrl: process.env.NUXT_LLM_BASE_URL,
      llmModel: process.env.NUXT_LLM_MODEL,
      supabaseUrl: process.env.NUXT_SUPABASE_URL,
      supabaseKey: process.env.NUXT_SUPABASE_KEY,
    },
  },

  typescript: {
    typeCheck: true,
    strict: true,
  },

  eslint: {
    checker: true,
    config: {
      standalone: false,
    },
  },

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  colorMode: {
    preference: "system", // default value of $colorMode.preference
    fallback: "light", // fallback value if not system preference found
    hid: "color-mode-script",
    globalName: "__NUXT_COLOR_MODE__",
    componentName: "ColorScheme",
    classPrefix: "",
    classSuffix: "",
    storage: "localStorage", // or 'sessionStorage' or 'cookie'
    storageKey: "color-mode",
  },
  shadcn: {
    /** Prefix for all the imported component */
    prefix: "",
    /**
     * Directory that the component lives in.
     *
     * @default "./components/ui"
     */
    componentDir: "./components/ui",
  },
  i18n: {
    lazy: true,
    defaultLocale: "zh",
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "lang",
      redirectOn: "root",
      alwaysRedirect: true,
    },
    langDir: "../locales",
    locales: [
      {
        code: "zh",
        name: "简体中文",
        file: "zh-CN.json",
      },
      // {
      //   code: "en",
      //   name: "English",
      //   file: "en-US.json",
      // },
    ],
  },
  security: {
    headers: {
      referrerPolicy: "strict-origin-when-cross-origin",
      crossOriginResourcePolicy: "cross-origin",
      contentSecurityPolicy: false,
      xXSSProtection: "1",
    },
  },
  csurf: {
    https: false,
    cookieKey: "csrf-token",
    cookie: {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
    },
    methodsToProtect: ["PUT", "PATCH"],
    encryptSecret: "uXvlFPqXgIRPU1HWohtd1eUFWJjEhqga",
    addCsrfTokenToEventCtx: true,
    headerName: "x-csrf-token",
  },
  supabase: {
    redirectOptions: {
      login: "/login",
      callback: "/",
      // exclude: ["/search/*"],
    },
    cookieOptions: {
      maxAge: 60 * 60 * 8,
      sameSite: "lax",
      secure: true,
    },
  },
});
