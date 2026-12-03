export default defineNuxtConfig({
  compatibilityDate: "latest",
  devtools: { enabled: true },

  css: ["~/assets/css/main.css"],

  modules: ["@nuxt/eslint", "@nuxt/ui", "@vueuse/nuxt"],

  experimental: {
    typescriptPlugin: true,
    typedPages: true,
    // Nuxt 4.5: single shared file watcher between Nuxt and Vite (faster dev, fewer FS handles)
    watcher: "builder",
  },

  // Nuxt 4.5 named layout slots (via @dxup/nuxt, needs experimental.typescriptPlugin):
  // layouts can expose extra <slot name="x">, pages fill them with <template #x>
  dxup: { features: { namedLayoutSlots: true } },

  runtimeConfig: {
    // Server-only secrets (DATABASE_URL, BETTER_AUTH_*, ADMIN_EMAILS) are read
    // directly from process.env in server code — not via runtimeConfig. Only
    // `public` lives here because those values must reach the browser; each
    // default is overridable at runtime by the matching NUXT_PUBLIC_* env var.
    public: {
      siteName: "Nuxt UI App",
      siteDescription: "Starter Nuxt 4 + Nuxt UI",
    },
  },

  // THE all-in-one split: one app, public site + admin app, separated here.
  // - public pages: classic SSR (default — no rule needed). Only add
  //   prerender/swr for a specific need: `"/": { prerender: true }`.
  // - /admin/**: client-rendered SPA island, gated by auth+admin middleware
  // For a landing-only project, delete the /admin rule (and the admin pages).
  routeRules: {
    "/admin/**": { ssr: false, appMiddleware: ["auth", "admin"] },
  },

  colorMode: {
    preference: "system",
    fallback: "light",
  },

  // Vite dev server host allow-list — needed only for apps with webhooks/callbacks
  // that reach this app FROM a container (e.g. Docker Desktop's
  // host.docker.internal). Vite rejects any unlisted Host header with its own
  // 403 "Blocked request" — BEFORE Nitro routes anything — which the caller
  // reads as an auth refusal, not a Vite guard, so the real bug hides behind a
  // misleading symptom. Dev-only concern: `nuxt build` has no
  // Vite dev server.
  // vite: {
  //   server: { allowedHosts: ["host.docker.internal"] },
  // },

  // Sourcemaps: server-only in dev, none in prod builds — the default makes
  // prod builds memory-heavy (OOMs in CI / small Docker VMs).
  $development: { sourcemap: { server: true, client: false } },
  sourcemap: false,

  typescript: {
    nodeTsConfig: {
      include: ["../drizzle.config.ts", "../vitest.config.ts", "../oxfmt.config.ts"],
    },
  },

  nitro: {
    // Node-side unit tests + scripts import server/utils — typecheck them in
    // the server context (nitro types + ~~ alias).
    typescript: {
      tsConfig: { include: ["../test/*.ts", "../scripts/**/*.ts"] },
    },
  },
})
