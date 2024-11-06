// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },
  ssr: true,
  modules: [
    "@pinia/nuxt",
    "@nuxtjs/tailwindcss",
    "@nuxt/eslint",
    "@nuxtjs/mdc",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
  ],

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
  mdc: {
    // highlight: {
    //   theme: "github-dark",
    //   // highlighter: "prism",
    // },
    components: {
      prose: true,
    },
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
  compatibilityDate: "2024-11-02",

  runtimeConfig: {
    apiBaseUrl: "",
    public: {},
  },
});
