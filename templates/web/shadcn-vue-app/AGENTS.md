# shadcn-vue-app — starter template

**This repo is a TEMPLATE, not a product.** It lives at
`templates/web/shadcn-vue-app` (in the plato repo) and is the starting point for
every new web app: admin dashboards, landing
pages, and (99% of the time) **all-in-one apps** where both surfaces live in one Nuxt app,
split internally by `routeRules`, never by repo.

If you are an agent working **inside a project bootstrapped from this template**, everything
below is your project's baseline conventions. If you are **customizing the template into a new
project**, start with the checklist below.

## Bootstrap a new project from this template

```bash
# 1. Copy (from the template root) — never copy build artifacts
rsync -a --exclude node_modules --exclude .nuxt --exclude .output --exclude .git \
  <plato-repo>/templates/web/shadcn-vue-app/ <new-project-path>/

# 2. In the new project
cd <new-project-path>
git init && bun install
cp .env.example .env   # then fill values
```

Then work through this checklist (grep for `shadcn-vue-app` and `Shadcn Vue App`):

1. **Identity** — `package.json` name · `runtimeConfig.public.appName` in `nuxt.config.ts` ·
   `NUXT_PUBLIC_APP_NAME` in `.env.example` · container names + `POSTGRES_DB` in
   `docker-compose.yml` (and `DATABASE_URL` in `.env.example`) · **project-specific
   ports** (see "Ports — never the defaults" below).
2. **Theme** — replace the neutral tokens in `app/assets/css/tailwind.css` per
   `docs/theming.md`. Never hardcode brand hexes in components.
3. **Nav & pages** — edit `app/utils/nav.ts`; replace the landing copy in
   `app/pages/index.vue`; build feature pages under `app/pages/admin/` following
   `app/pages/admin/users.vue` as the exemplar.
4. **Domain schema** — add tables to `server/db/schema.ts`, then
   `bun run db:generate && bun run db:migrate`. Auth tables are already there.
5. **Update THIS file** — rewrite the top section to describe the product; keep the
   conventions sections. Delete the bootstrap checklist from the project copy.

**Per project type:**

- **All-in-one (default, 99%)** — keep everything.
- **Admin-only** — delete `app/pages/index.vue` + `app/layouts/default.vue`, add
  `"/": { redirect: "/admin" }` to `routeRules`.
- **Landing-only (no accounts, no DB)** — delete `server/api/admin`, `server/api/auth`,
  `server/db`, `server/utils/{auth,require-auth}.ts`, `app/middleware/auth.global.ts`,
  `app/pages/{login,admin/**}`, `app/layouts/{admin,auth}.vue`, `app/utils/auth-client.ts`,
  `app/composables/useUsers.ts`, `scripts/`, `test/{db.test.ts,helpers}`, docker-compose db
  service, and the better-auth/drizzle/postgres/pglite deps. What remains is a pure Nuxt +
  shadcn-vue site.
- **Separate admin + landing folders (rare)** — bootstrap the template twice; strip each side.

## Stack

TypeScript · Nuxt 4.5+ (Vue 3) · Nitro server routes · shadcn-vue (new-york) + Tailwind v4 +
reka-ui · Better Auth (email/password + admin plugin, `role`/`active` user fields) · Drizzle
ORM v1 + PostgreSQL (postgres-js; pglite in tests) · Zod v4 · Pinia v4 + Pinia Colada (server
state) · TanStack Vue Form · TanStack Vue Table · unovis (charts) · vue-sonner (toasts) ·
Bun · Vitest 4 + @nuxt/test-utils · ESLint (@nuxt/eslint) + oxfmt · justfile.

**Stable error codes:** Nuxt ≥ 4.5 and Pinia v4 emit diagnostics via
[nostics](https://nostics.dev) — every build/runtime warning or error carries a stable
code (e.g. `NUXT_E1001`, `NUXT_B5001`) plus a why + fix, with a docs page for the
non-trivial ones. Treat the code as the search key; production builds strip the prose
and keep only the code, so resolve codes instead of pattern-matching message text.
Nuxt 4.5 features enabled in `nuxt.config.ts`: **named layout slots**
(`dxup.features.namedLayoutSlots` — layouts expose `<slot name="x">`, pages fill them
with `<template #x>`) and the **shared file watcher** (`experimental.watcher: "builder"`).

## Two surfaces, one app (routeRules)

`nuxt.config.ts` is the single split point:

- Public surface (`/`, marketing, docs): **classic SSR** by default. Add
  `prerender: true` per route only for a real need (SEO snapshot of a static page).
- Admin surface (`/admin/**`): `ssr: false` — an auth-gated client SPA; server-rendering it
  just to gate on the client adds nothing.
- `/api/**`: `cache: false` + `no-store` by default; add narrow per-route caching only for
  provably-static data.

Auth gating lives in `app/middleware/auth.global.ts` (guards `/admin` prefix only) and in
`server/utils/require-auth.ts` (`requireAuth` / `requireAdmin`) on every protected route.

## Layout

| Path                      | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `app/layouts/default.vue` | Public surface (header/footer)                                 |
| `app/layouts/admin.vue`   | Sidebar + breadcrumb shell (`useBreadcrumbs`)                  |
| `app/layouts/auth.vue`    | Centered card (login)                                          |
| `app/components/ui/`      | Vendored shadcn-vue components — add via `bunx shadcn-vue add` |
| `app/components/`         | App shell (AppSidebar, PageHeader, states, StatusBadge…)       |
| `app/composables/`        | Pinia Colada queries/mutations (`useUsers.ts` = exemplar)      |
| `app/utils/nav.ts`        | Sidebar nav definition                                         |
| `server/api/**`           | Thin controllers: validate (Zod) → authorize → query → DTO     |
| `server/db/`              | Drizzle schema + migrations + prod migrator                    |
| `server/utils/`           | `auth.ts` (Better Auth), `require-auth.ts`, `env.ts`           |
| `shared/`                 | Client+server-safe code: Zod schemas, DTO types                |
| `test/`                   | Vitest projects: `unit` (node+pglite) & `nuxt` (components)    |

## Backend rules

- API route files (`server/api/**`) are **thin controllers** — no business logic.
- Request flow: **validate (Zod, schema from `shared/`) → authorize (`requireAuth`/
  `requireAdmin`) → query/service → return DTO** (selected columns, never raw `select()`
  rows by habit).
- Secrets/DB access never go in `shared/`. Env is validated at boot
  (`server/plugins/validate-env.ts` + `server/utils/env.ts`) — extend the Zod schema when
  adding env vars, and mirror them in `.env.example`.
- When the domain grows past CRUD, move to `server/modules/<domain>/` (service + repository)
  (a modular monolith).

## Frontend conventions (the docs are the contract)

- **Server state → Pinia Colada** (`docs/data-fetching.md`). Components never inline
  `$fetch` for cached data; queries/mutations live in `app/composables/`.
- **Forms → TanStack Vue Form + Zod** (`docs/forms.md`). **Never reintroduce vee-validate
  or `shadcn-vue add form`** — bind TanStack fields to raw shadcn primitives.
- **Theming → tokens only** (`docs/theming.md`). Components use roles (`bg-primary`,
  `text-muted-foreground`), never hexes.
- **Testing → projects model** (`docs/testing.md`): scoped runs while coding,
  `test:changed` before commit, full suite pre-merge only.
- shadcn-vue components are auto-imported (no `import { Button }`), prefix `""`.
  `app/components/ui/**` is vendored/generated — update via the shadcn-vue CLI, and never
  fight its lint exemptions.

## Ports — never the defaults

Many agents work on many projects on this machine at the same time — same stack,
dockerized where it matters. Default ports (3000, 5432, 19000…) WILL collide with a
sibling project. At bootstrap, give the project its own ports:

- **Docker infra**: set `APP_DB_PORT` / `APP_MINIO_PORT` / `APP_MINIO_CONSOLE_PORT`
  in `.env` (`docker-compose.yml` reads them; container-internal ports stay
  standard) and use the same DB port in `DATABASE_URL`.
- **Nuxt dev server**: set a per-project `PORT` in `.env` (Nuxt honors it) instead
  of camping on 3000.

## Commands

```bash
bun install                 # deps
docker compose up -d --wait # dev Postgres + MinIO (host ports from .env — see Ports above)
bun run dev                 # dev server (per-project PORT from .env — see Ports above)
bun run db:generate         # migration from schema changes
bun run db:migrate          # apply migrations
ADMIN_PASSWORD=... just seed # first admin user (admin@example.com)
bun run check               # oxfmt + eslint --fix + nuxt typecheck
bun run test:unit           # node project (server/shared/app-utils, pglite DB)
bun run test:nuxt           # Nuxt project (components, mountSuspended)
bun run test:changed        # tests affected by the uncommitted diff
bun run test                # full suite — pre-merge gate only
```

`just` mirrors these (`just serve-dev`, `just db-up`, `just check`, …).

## Storage

`docker compose` ships a dev **MinIO** (S3-compatible; console http://localhost:19001,
bucket `app-uploads` auto-created; env block ready in `.env.example`). The S3 SDK is NOT
pre-installed — when a project needs uploads, add `@aws-sdk/client-s3` +
`@aws-sdk/s3-request-presigner` and write an S3 client util
(`server/utils/s3.ts`) plus presign routes.

## Skills & MCP

- Agent skills (shadcn-vue, nuxt, vue, drizzle, better-auth, pinia-colada, tanstack, vitest,
  design…) are not vendored: README.md, "Agent skills", lists each one with its install
  command. Installed skills land in `.agents/skills/` (with `.claude/skills/` links).
- Never lint/format `.agents/**` or `.claude/**` (already excluded in eslint/oxfmt config).
- `.mcp.json` wires the nuxt, shadcn-vue, better-auth and context7 MCP servers — use them
  (component search, docs lookup) before guessing an API.

## Hard rules

- **Bun**, never npm/yarn/pnpm. Formatting is **oxfmt** (`semi: false`); don't add Prettier.
- Don't edit `app/components/ui/**` by hand except to fix a real bug — regenerate/add via
  `bunx shadcn-vue@latest add <component>`.
- All input crossing `server/api/**` is Zod-validated before use; protected routes call
  `requireAuth`/`requireAdmin` first.
- Co-locate `*.test.ts` next to code; test scripts use `vitest run` (non-watch) so agent
  runs always exit.
- Keep `.env.example` in sync with `server/utils/env.ts` — an agent bootstrapping the
  project must be able to `cp .env.example .env` and run.
