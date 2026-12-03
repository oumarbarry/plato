# Testing — Vitest projects model

Two Vitest projects ([nuxt.com/docs/4.x/getting-started/testing](https://nuxt.com/docs/4.x/getting-started/testing)),
configured in `vitest.config.ts`:

- **`unit`** — node env: `server/**`, `shared/**`, `app/utils/**`, `test/*.test.ts`.
  DB tests run on a real in-memory Postgres (pglite).
- **`nuxt`** — Nuxt env: `app/**` components/composables/pages, `test/nuxt/**`.
  Use `mountSuspended` + `mockNuxtImport` from `@nuxt/test-utils/runtime`.

Co-locate `*.test.ts` next to the code — the project globs route them automatically.
Conventions are machine-enforced by ESLint vitest rules (`no-focused-tests`,
`expect-expect`; `any` allowed in tests).

## The test gate — use the smallest run that covers the change

Scoped runs are near-free; the full suite is the pre-merge gate, not the per-change one.
Escalate, never default to full:

1. **While coding** — the touched file/dir, scoped to its project:
   `bun run test:unit -- <path>` · `bun run test:nuxt -- <path>`
2. **Before committing a task** — `bun run test:changed`: tests affected by the uncommitted
   diff, traced through the import graph (already catches cross-module callers).
3. **Branch checkpoint** — `bun run test:branch`: affected by all commits vs main.
4. **Full `bun run test`** — ONLY for: final pre-merge gate, merge-conflict resolution, or
   changes the import graph can't trace (migrations SQL, `vitest.config.ts`,
   `test/setup*`/`test/helpers`, dependency bumps).

All test scripts use `vitest run` (non-watch) so agent runs always exit; `test:watch` is the
human inner loop.

## DB tests — real pglite, never mocks

`test/helpers/db.ts` boots **one** migrated WASM Postgres per worker; `makeTestDb()` hands
it out with every public table truncated:

```ts
it("creates a thing", async () => {
  const db = await makeTestDb() // ALWAYS inside the test, never module scope
  // insert → assert values
})
```

- Never keep a db reference across tests — the next test's truncate wipes it.
- Never mock the DB, repositories, or services — mock only **true boundaries** (external
  HTTP APIs, mail/SMS senders, S3, clocks).
- The `unit` project runs `pool: threads` with `isolate: false` (shared module registry,
  much faster). Consequence: **never `vi.mock` a shared module in the unit project** — it
  races the real import and flakes; spy on the real instance or inject instead. Don't
  re-enable isolation as a "fix" — find the leaking state.

## Writing tests (vitest.dev/guide/learn/writing-tests-with-ai)

- Assert **values, not existence**: `toBe`/`toEqual`/`toMatchObject` on real fields.
  `toBeDefined`/`toBeTruthy` only where existence _is_ the contract (opaque ids, hashes).
- Assert **behavior, not implementation**: returned DTOs, thrown errors, resulting DB
  state — never internal call order.
- Async UI effects: `await vi.waitFor(() => expect(...))` — never fixed `setTimeout` sleeps.
- Repetitive input/output cases → `it.each`. Cover error paths and boundaries, not just the
  happy path.

## Component tests (nuxt project)

`mountSuspended` mounts with the full Nuxt runtime (auto-imports, plugins). The auth session
is pre-stubbed as a signed-in admin in `test/nuxt/setup.ts`; per-file mocks override it.
Exemplar: `test/nuxt/StatusBadge.test.ts`.

For API-calling composables, mock `$fetch` (`vi.stubGlobal("$fetch", …)`) or use
`registerEndpoint` from `@nuxt/test-utils`.
