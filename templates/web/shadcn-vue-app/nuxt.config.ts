import tailwindcss from "@tailwindcss/vite"

export default defineNuxtConfig({
  compatibilityDate: "latest",
  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      // Overridable at runtime via NUXT_PUBLIC_APP_NAME
      appName: "Shadcn Vue App",
    },
  },

  css: ["~/assets/css/tailwind.css"],
  vite: { plugins: [tailwindcss()] },

  sourcemap: import.meta.dev ? { server: true, client: false } : false,

  experimental: {
    typescriptPlugin: true,
    typedPages: true,
    // Nuxt 4.5: single shared file watcher between Nuxt and Vite (faster dev, fewer FS handles)
    watcher: "builder",
  },

  // Nuxt 4.5 named layout slots (via @dxup/nuxt, needs experimental.typescriptPlugin):
  // layouts can expose extra <slot name="x">, pages fill them with <template #x>
  dxup: { features: { namedLayoutSlots: true } },

  modules: [
    "@nuxt/eslint",
    "@nuxt/fonts",
    "@vueuse/nuxt",
    "@pinia/nuxt",
    "@pinia/colada-nuxt",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
  ],

  shadcn: { prefix: "" },

  colorMode: {
    preference: "system",
    fallback: "light",
    classSuffix: "", // shadcn-vue/tailwind v4 dark variant needs the bare `.dark` class
  },

  fonts: {
    families: [
      {
        name: "Public Sans",
        provider: "google",
        weights: [400, 500, 600, 700, 800],
      },
    ],
  },

  // The one-app / two-surfaces pattern: the public surface stays classic SSR
  // (add prerender per-route only on a real need), the auth-gated admin SPA
  // skips SSR (session gating makes SSR pointless), and API responses are
  // never cached by default.
  routeRules: {
    "/admin/**": { ssr: false },
    "/api/**": { cache: false, headers: { "cache-control": "no-store" } },
  },

  nitro: {
    esbuild: { options: { target: "esnext" } },
    // root unit tests exercise server utils (~~/server/*) — typecheck them in the server project
    typescript: { tsConfig: { include: ["../test/*.ts", "../test/helpers/**/*"] } },
    ignore: ["**/*.test.ts", "**/*.spec.ts"],
  },

  typescript: {
    // Root-level config files aren't covered by any generated tsconfig project,
    // so tsserver can't resolve `process` (Node types) in them.
    nodeTsConfig: {
      include: [
        "../drizzle.config.ts",
        "../vitest.config.ts",
        "../oxfmt.config.ts",
        "../scripts/**/*",
      ],
    },
  },
})
