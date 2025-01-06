import antfu from "@antfu/eslint-config";
import stylistic from "@stylistic/eslint-plugin";
import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt(
  antfu({
    stylistic: {
      indent: 2,
      semi: true,
      quotes: "double",
    },
    formatters: true,
    typescript: true,
    vue: true,
    ignores: [
      "node_modules/**",
      "dist/**",
      ".output/**",
      "public/**",
      ".nuxt/**",
      "pnpm-lock.yaml",
      // "components/ui/**",
    ],
    plugins: {
      "@stylistic": stylistic,
    },
    rules: {
      "vue/comma-dangle": ["error", "only-multiline"],
      "style/comma-dangle": ["error", "only-multiline"],
      "style/operator-linebreak": ["error", "after"],
      "@stylistic/brace-style": ["error", "1tbs"],
      "vue/html-self-closing": [
        "error",
        {
          html: {
            void: "always",
            normal: "always",
            component: "always",
          },
          svg: "always",
          math: "always",
        },
      ],
    },
  })
);
