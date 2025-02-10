// https://nuxt.com/docs/api/configuration/nuxt-config
import process from "node:process";

export default defineNuxtConfig({
  devtools: { enabled: process.env.NODE_ENV !== "production" },
  ssr: true,
  nitro: {
    vercel: {
      functions: {
        maxDuration: 60,
      },
    },
  },
  modules: [
    "@pinia/nuxt",
    "pinia-plugin-persistedstate/nuxt",
    "@nuxtjs/tailwindcss",
    "@nuxt/eslint",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
    "@nuxtjs/i18n",
    "nuxt-security",
    "@nuxtjs/supabase",
  ],
  css: ["highlight.js/styles/atom-one-dark.min.css"],
  compatibilityDate: "2024-11-02",
  build: {
    analyze: process.env.NODE_ENV !== "production",
  },
  runtimeConfig: {
    supabaseUrl: "",
    supabaseKey: "",
    public: {},
    private: {
      apiBaseUrl: "",
      apiToken: "",

      llmProvider: "",
      llmBaseUrl: "",
      llmModel: "",
      llmGenerateModel: "",
      llmChatModel: "",
      llmTemperature: "",
      llmMaxTokens: "",
      openaiApiKey: "",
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
  tailwindcss: {
    viewer: false,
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
      {
        code: "zh-TW",
        name: "繁體中文",
        file: "zh-TW.json",
      },
      {
        code: "en",
        name: "English",
        file: "en-US.json",
      },
      {
        code: "ja",
        name: "日本語",
        file: "ja-JP.json",
      },
      {
        code: "ko",
        name: "한국어",
        file: "ko-KR.json",
      },
      {
        code: "es",
        name: "Español",
        file: "es-ES.json",
      },
      {
        code: "ar",
        name: "العربية",
        file: "ar-EG.json",
      },
      {
        code: "sw",
        name: "Kiswahili",
        file: "sw-KE.json",
      },
      {
        code: "hi",
        name: "हिन्दी",
        file: "hi-IN.json",
      },
      {
        code: "th",
        name: "ไทย",
        file: "th-TH.json",
      },
      {
        code: "vi",
        name: "Tiếng Việt",
        file: "vi-VN.json",
      },
    ],
  },
  security: {
    csrf: true,
    headers: {
      referrerPolicy: "strict-origin-when-cross-origin",
      crossOriginResourcePolicy: "cross-origin",
      contentSecurityPolicy: false,
      xXSSProtection: "1",
    },
  },
  supabase: {
    redirectOptions: {
      login: "/",
      callback: "/",
      exclude: ["/**/search", "/**/search/*", "/api/*/search", "/**/profile"],
    },
    cookieOptions: {
      maxAge: 60 * 60 * 8,
      sameSite: "lax",
      secure: true,
    },
  },
});
