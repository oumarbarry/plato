# nuxt-ui-app — starter template

Nuxt 4 + Nuxt UI v4 starter used to bootstrap every new web app (admin dashboards,
landing pages — most often **all-in-one**: public site + admin in a single app,
split internally via `routeRules`). Auth (Better Auth, email/password + admin
roles) and DB (Drizzle + PostgreSQL) are wired and tested.

## Provenance

- **Canonical template** (never customize in place — copy it): `templates/web/nuxt-ui-app`

## Bootstrapping a new project

```bash
# from the plato repo root
cp -R templates/web/nuxt-ui-app <new-project-path>
cd <new-project-path> && rm -rf node_modules .nuxt .output && bun install
cp .env.example .env   # then fill DATABASE_URL + BETTER_AUTH_SECRET (openssl rand -base64 48)
just dev-up            # dev infra containers: postgres + minio (compose.dev.yaml)
bun run db:migrate     # baseline auth migration ships with the template; db:generate only after schema changes
bun run dev
```

Then customize (in this order — cheap to expensive):

1. **Identity**: `package.json` name · `nuxt.config.ts` `runtimeConfig.public`
   (siteName/siteDescription) · `public/favicon.svg` · html lang in `app/app.vue`
   and `app/error.vue` (default `en`) · **project-specific ports** in `.env`
   (see "Ports — never the defaults" below).
2. **Branding**: `app/app.config.ts` (Nuxt UI `colors.primary/neutral`) ·
   `app/assets/css/main.css` (fonts + design tokens — see the reference app's
   main.css for a premium token layer example).
3. **Shape** — pick the project type in `nuxt.config.ts` `routeRules`:
   - **All-in-one (99% of cases, the default)**: keep as is. Public pages in
     classic SSR (add `prerender`/`swr` rules only for a specific need),
     `/admin/**` is a client-rendered island gated by the `auth` + `admin`
     middleware.
   - **Landing-only**: delete the `/admin/**` rule, `app/pages/admin/`,
     `app/pages/login.vue`, `app/layouts/admin.vue`, `app/middleware/`,
     `server/api/admin/`, and — if no user accounts at all — everything auth/db
     (`server/utils/{auth,db,require-auth}.ts`, `server/db/`, `server/api/auth/`,
     `app/lib/`, `app/composables/use-session.ts`, drizzle/better-auth/postgres deps).
   - **Separate admin + landing folders (rare)**: copy the template twice; strip
     admin from one and landing from the other.
4. **Pages**: `app/pages/index.vue` is a placeholder landing — rebuild it per
   project (use the design skills listed in README.md, "Agent skills"). Add admin sections by
   copying the `app/pages/admin/users.vue` + `server/api/admin/users.get.ts` pair.
5. **Schema**: project tables go at the bottom of `server/db/schema.ts`; never
   touch the Better Auth core tables. `bun run db:generate` after every change.

## Ports — never the defaults

Many agents work on many projects on this machine at the same time — same stack,
dockerized where it matters. Default ports (3000, 5432, 9000…) WILL collide with a
sibling project. At bootstrap, give the project its own ports:

- **Docker infra**: set `DEV_DB_PORT` / `DEV_MINIO_PORT` in `.env`
  (`compose.dev.yaml` reads them; container-internal ports stay standard) and use
  the same DB port in `DATABASE_URL`.
- **Nuxt dev server**: set a per-project `PORT` in `.env` (Nuxt honors it) instead
  of camping on 3000.

## Commands

```bash
just dev-up            # dev infra: postgres + minio (just dev-down / dev-nuke / dev-logs)
bun run dev            # Nuxt dev server (per-project PORT from .env — see Ports above)
bun run build          # Production build
bun run lint           # ESLint (--fix to autofix)
bun run typecheck      # Nuxt typecheck (vue-tsc)
bun run check          # oxfmt + eslint --fix + typecheck
bun run test           # All tests, single run (vitest run — never bare watch for agents)
bun run test:unit      # unit project (node: server/** + shared/** + test/*)
bun run test:nuxt      # nuxt project (app/** + test/nuxt/**, mountSuspended)
bun run test:changed   # Tests affected by the uncommitted diff (import graph)
bun run db:generate    # Generate Drizzle migration from schema.ts
bun run db:migrate     # Apply migrations (dev)
```

## Deployment check

Never trust a `200` on `/` as proof a production build works. `package.json`'s
`overrides.@unhead/vue` pins a single `@unhead/vue` version because `@nuxt/ui`
and `nuxt` can each pull a different major on their own — when bun doesn't
dedupe them, two `@unhead/vue` instances coexist and the prod build silently
drops ALL dynamic `<head>` output, client hydration script included. Dev is
unaffected (Vite's pipeline masks it); only the built output breaks, and the
page still returns 200. Verify the *served* HTML after every `bun run build`:

```bash
just serve &                                   # or: bun run build && node .output/server/index.mjs
curl -s http://localhost:$PORT/login | grep -c 'type="module"'   # 0 = hydration is dead
```

A non-zero count means the client bundle script tag made it into the response.
If it's `0`, check that the `@unhead/vue` override above survived `bun install`
(`bun.lock` should resolve exactly one `@unhead/vue` version).

## Stack & conventions

- Nuxt 4.5+, Vue 3 Composition API + `<script setup>` + TypeScript
- **Stable error codes** (Nuxt ≥ 4.5, via [nostics](https://nostics.dev)): build &
  runtime warnings/errors carry a stable code like `NUXT_E1001` / `NUXT_B5001` plus a
  why + fix. Treat the code as the search key (greppable, bookmarkable, linked docs
  page); production builds strip the prose and keep only the code — so always resolve
  codes, don't pattern-match on message text.
- Nuxt 4.5 features enabled in `nuxt.config.ts`: **named layout slots**
  (`dxup.features.namedLayoutSlots` — layouts expose `<slot name="x">`, pages fill
  them with `<template #x>`) and the **shared file watcher**
  (`experimental.watcher: "builder"`).
- UI: **Nuxt UI v4** components + TailwindCSS 4 — reach for Nuxt UI components
  (incl. the former Pro components: UPageHero, UDashboard\*, UHeader, UFooter…)
  before writing custom markup. The `nuxt-ui` MCP server and
  the `nuxt-ui` skill have the full component API.
- Forms: zod schema + `UForm`/`UFormField` (pattern: `app/pages/login.vue`)
- Auth: Better Auth — client `app/lib/auth-client.ts`, server `server/utils/auth.ts`,
  session composable `app/composables/use-session.ts`. First admin: set
  `ADMIN_EMAILS` in `.env` before signup.
- Every protected server route starts with `requireAuth(event)` /
  `requireAdmin(event)` (`server/utils/require-auth.ts`) — client middleware is
  UX, the server gate is the security boundary.
- Database: Drizzle ORM + PostgreSQL (postgres-js). Core builder only
  (`db.select()...`); add `defineRelations` if RQB is needed.
- Package manager: **bun** (`bun run` / `bun add`)
- Formatting: oxfmt (no semicolons); lint: @nuxt/eslint flat config. `.agents/skills/`
  and `server/db/migrations/` are never formatted/linted.

## Code layout

| Path              | Purpose                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| `app/`            | Vue pages, layouts, components, middleware                                                         |
| `app/layouts/`    | `default` (public site) · `admin` (dashboard) · `auth` (centered)                                  |
| `server/api/`     | Nitro routes; `admin/` = requireAdmin-gated                                                        |
| `server/utils/`   | auto-imported server helpers (db, auth, guards)                                                    |
| `server/db/`      | Drizzle schema + migrations + prod migrator                                                        |
| `shared/`         | Types/utils shared app ↔ server (create as needed)                                                 |
| `test/`           | unit setup + cross-cutting tests; co-locate `*.test.ts` next to code otherwise                     |
| `.agents/skills/` | Agent skills, installed per project (see README.md, "Agent skills")                               |

## Testing

Vitest projects model: `unit` (node env — server/shared logic) and `nuxt`
(Nuxt env — components/composables via `mountSuspended` / `mockNuxtImport`).
Co-locate `*.test.ts` next to the code; the project globs route them.

**Gate — smallest run that covers the blast radius, never default to full suite:**
while coding → the touched file; before committing → `bun run test:changed`;
full `bun run test` only pre-merge or for changes the import graph can't trace.

Conventions (enforced by the ESLint vitest rules):

- Mock only true boundaries (auth session lookup, external APIs) — see
  `test/require-auth.test.ts`.
- Assert values, not existence; assert behavior, never internal call order.
- Async UI effects: `await vi.waitFor(() => expect(...))` — never fixed sleeps.
- Repetitive cases → `it.each`. Cover error paths, not just happy path.
- For DB-heavy logic, bring a real in-memory pglite harness instead of stubbing
  drizzle chains.
- Mounting a page standalone (`mountSuspended`) with named layout slots
  (`dxup.features.namedLayoutSlots`, see Stack & conventions) needs the layout's
  slot provider stubbed — a real page has no layout wrapper when mounted alone.
  `@dxup/nuxt` renamed the provider call `set()` → `use()` in 0.5.5 and the
  dependency range floats, so stub BOTH to stay version-proof:
  ```ts
  const layoutSlots = { slots: shallowRef({}), ready: Promise.resolve(), set: () => {}, use: () => {} }
  // mountSuspended(Page, { global: { provide: { [Symbol.for("dxup:layout-slots")]: layoutSlots } } })
  ```

## Skills & MCP

- `.mcp.json` wires the **nuxt**, **nuxt-ui**, **better-auth** and **context7**
  MCP servers — use them for up-to-date API docs before guessing.
- The recommended skills for the whole stack (Nuxt, Vue, Nuxt UI, Reka UI,
  Tailwind design, Drizzle, Better Auth, Vitest, and a full design/UX pack) are
  not vendored: README.md, "Agent skills", lists each one with its install
  command. Consult the matching skill before non-trivial work in its area.
- When a project drops a dependency (e.g. landing-only strips Drizzle/Better
  Auth), skip or remove the matching skills.
