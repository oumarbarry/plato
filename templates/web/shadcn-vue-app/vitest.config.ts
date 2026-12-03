import { resolve } from "node:path"
import { defineConfig } from "vitest/config"
import { defineVitestProject } from "@nuxt/test-utils/config"

// Nuxt's path aliases, needed by the unit (node) project which has no Nuxt resolver.
const alias = {
  "~~": resolve(__dirname, "."),
  "@@": resolve(__dirname, "."),
  "~": resolve(__dirname, "app"),
  "@": resolve(__dirname, "app"),
}

export default defineConfig({
  test: {
    // Spies/mocks never leak across tests (vitest.dev/guide/learn/writing-tests-with-ai).
    restoreMocks: true,
    // <Suspense> warning fires on every mountSuspended and is unfixable our side.
    onConsoleLog: (log) =>
      log.includes("<Suspense> is an experimental feature") ? false : undefined,

    projects: [
      // Unit project — pure Node logic (server/, shared/, app/utils/).
      {
        resolve: { alias },
        test: {
          name: "unit",
          globals: true,
          environment: "node",
          setupFiles: ["./test/setup.ts"],
          // pglite is WASM; threads run it faster than the default forks pool.
          pool: "threads",
          // Share the worker module registry. The per-worker pglite singleton stays
          // safe because makeTestDb truncates before each handout. So never vi.mock
          // a shared module here — it races the real import; spy or inject instead.
          isolate: false,
          // Headroom for the one-time pglite boot+migrate on a worker's first test.
          testTimeout: 20_000,
          hookTimeout: 20_000,
          include: [
            "test/*.test.ts",
            "shared/**/*.test.ts",
            "server/**/*.test.ts",
            "app/utils/**/*.test.ts", // Pure utils — node env, no reason to boot Nuxt.
          ],
        },
      },

      // Nuxt runtime — use mockNuxtImport / mountSuspended here, not manual stubs.
      await defineVitestProject({
        test: {
          name: "nuxt",
          globals: true,
          environment: "nuxt",
          setupFiles: ["./test/nuxt/setup.ts"],
          include: ["test/nuxt/**/*.test.ts", "app/**/*.test.ts"],
          exclude: ["app/utils/**"], // → unit project
        },
      }),
    ],
  },
})
