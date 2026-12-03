# shadcn-vue-app

Starter template for web apps (admin dashboards, landing pages, all-in-one) —
Nuxt 4 · shadcn-vue · Tailwind v4 · Better Auth · Drizzle/PostgreSQL · Pinia Colada ·
TanStack Form · Vitest · Bun.

Template home: `templates/web/shadcn-vue-app` (in the plato repo)

**Agents / customization guide: see [AGENTS.md](AGENTS.md)** (CLAUDE.md points there).
Conventions: [docs/data-fetching.md](docs/data-fetching.md) ·
[docs/forms.md](docs/forms.md) · [docs/testing.md](docs/testing.md) ·
[docs/theming.md](docs/theming.md)

## Quickstart

```bash
bun install
cp .env.example .env
docker compose up -d --wait     # Postgres :5432 + MinIO :19000 (console :19001)
bun run db:migrate
ADMIN_PASSWORD=admin12345678 bun run seed:admin   # admin@example.com
bun run dev                     # http://localhost:3000
```

- `/` — public landing (classic SSR)
- `/login` — sign in (seeded admin)
- `/admin` — dashboard · `/admin/users` — user management · `/admin/settings`

## Everyday commands

```bash
bun run check          # oxfmt + eslint --fix + nuxt typecheck
bun run test           # vitest (unit + nuxt projects; DB tests on embedded pglite — no docker needed)
bun run db:generate    # migration from schema changes
just                   # list all recipes
```

## Agent skills

This template was built with the agent skills below. They are not redistributed
here (each one has its own upstream and license): install the ones you want.
Commands use the [skills](https://github.com/vercel-labs/skills) CLI, which installs
into `.agents/skills/` (and links them for Claude Code). Run them from the project root.

| Source | Skills | Install |
| ------ | ------ | ------- |
| [antfu/skills](https://github.com/antfu/skills) | `nuxt`, `pinia`, `vite`, `vitepress`, `vitest`, `vue` | `npx skills add antfu/skills --skill nuxt --skill pinia --skill vite --skill vitepress --skill vitest --skill vue` |
| [anthropics/skills](https://github.com/anthropics/skills) | `frontend-design` | `npx skills add anthropics/skills --skill frontend-design` |
| [better-auth/skills](https://github.com/better-auth/skills) | `better-auth-best-practices`, `better-auth-security-best-practices`, `create-auth-skill`, `email-and-password-best-practices`, `organization-best-practices`, `two-factor-authentication-best-practices` | `npx skills add better-auth/skills --skill better-auth-best-practices --skill better-auth-security-best-practices --skill create-auth-skill --skill email-and-password-best-practices --skill organization-best-practices --skill two-factor-authentication-best-practices` |
| bundled with `drizzle-kit` | `drizzle`, `drizzle-generate`, `drizzle-hints`, `drizzle-migrations`, `drizzle-output-modes`, `drizzle-pull`, `drizzle-push`, `drizzle-responses-and-errors` | `bun x drizzle-kit skills` (run in the project, installs the whole Drizzle bundle) |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | `animation-vocabulary`, `emil-design-eng`, `review-animations` | `npx skills add emilkowalski/skills --skill animation-vocabulary --skill emil-design-eng --skill review-animations` |
| [evlog.dev](https://evlog.dev) | `analyze-logs`, `build-audit-logs`, `review-logging-patterns` | `npx skills add https://evlog.dev --skill analyze-logs --skill build-audit-logs --skill review-logging-patterns` |
| [vite-doctor.onmax.me](https://vite-doctor.onmax.me) | `doctor` | `npx skills add https://vite-doctor.onmax.me --skill doctor` |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `high-end-visual-design`, `industrial-brutalist-ui`, `redesign-existing-projects` | `npx skills add Leonxlnx/taste-skill --skill high-end-visual-design --skill industrial-brutalist-ui --skill redesign-existing-projects` |
| [mckinsey/vizro](https://github.com/mckinsey/vizro) | `dashboard-design` | `npx skills add mckinsey/vizro --skill dashboard-design` |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `design`, `ui-ux-pro-max` | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill design --skill ui-ux-pro-max` |
| [onmax/nuxt-skills](https://github.com/onmax/nuxt-skills) | `nuxt`, `nuxt-modules`, `reka-ui` | `npx skills add onmax/nuxt-skills --skill nuxt --skill nuxt-modules --skill reka-ui` |
| [pi0/mdzilla](https://github.com/pi0/mdzilla) | `mdzilla` | `npx skills add pi0/mdzilla --skill mdzilla` |
| [skilld-dev/vue-ecosystem-skills](https://github.com/skilld-dev/vue-ecosystem-skills) | `pinia-colada-skilld`, `reka-ui-skilld`, `tanstack-vue-form-skilld`, `tanstack-vue-table-skilld`, `tanstack-vue-virtual-skilld`, `unovis-vue-skilld`, `vue-router-skilld`, `vue-test-utils-skilld` | `npx skills add skilld-dev/vue-ecosystem-skills --skill pinia-colada-skilld --skill reka-ui-skilld --skill tanstack-vue-form-skilld --skill tanstack-vue-table-skilld --skill tanstack-vue-virtual-skilld --skill unovis-vue-skilld --skill vue-router-skilld --skill vue-test-utils-skilld` |
| [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue) | `shadcn-vue` | `npx skills add unovue/shadcn-vue --skill shadcn-vue` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `web-design-guidelines` | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` |
| [vuejs-ai/skills](https://github.com/vuejs-ai/skills) | `create-adaptable-composable`, `vue-best-practices`, `vue-debug-guides`, `vue-pinia-best-practices`, `vue-testing-best-practices` | `npx skills add vuejs-ai/skills --skill create-adaptable-composable --skill vue-best-practices --skill vue-debug-guides --skill vue-pinia-best-practices --skill vue-testing-best-practices` |
| [vueuse/skills](https://github.com/vueuse/skills) | `vueuse-functions` | `npx skills add vueuse/skills --skill vueuse-functions` |
| [wshobson/agents](https://github.com/wshobson/agents) | `tailwind-design-system`, `typescript-advanced-types` | `npx skills add wshobson/agents --skill tailwind-design-system --skill typescript-advanced-types` |

`nuxt` exists in both `antfu/skills` and `onmax/nuxt-skills` under the same name: install
one, or install the second into a renamed folder.
