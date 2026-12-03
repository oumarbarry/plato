# nuxt-ui-app

Nuxt 4 + Nuxt UI v4 starter: landing + admin in one app (split by `routeRules`),
Better Auth (email/password + admin roles), Drizzle + PostgreSQL, Vitest, oxfmt.

## Getting started

```bash
bun install
cp .env.example .env    # DATABASE_URL + BETTER_AUTH_SECRET (openssl rand -base64 48)
just dev-up             # postgres + minio (compose.dev.yaml)
bun run db:migrate
bun run dev             # http://localhost:3000
```

First admin: put your email in `ADMIN_EMAILS` (.env) **before** signing up.

Full customization guide (for agents and humans): [AGENTS.md](AGENTS.md).

## Agent skills

This template was built with the agent skills below. They are not redistributed
here (each one has its own upstream and license): install the ones you want.
Commands use the [skills](https://github.com/vercel-labs/skills) CLI, which installs
into `.agents/skills/` (and links them for Claude Code). Run them from the project root.

| Source | Skills | Install |
| ------ | ------ | ------- |
| [antfu/skills](https://github.com/antfu/skills) | `nuxt`, `vite`, `vitest`, `vue` | `npx skills add antfu/skills --skill nuxt --skill vite --skill vitest --skill vue` |
| [anthropics/skills](https://github.com/anthropics/skills) | `frontend-design` | `npx skills add anthropics/skills --skill frontend-design` |
| [better-auth/skills](https://github.com/better-auth/skills) | `better-auth-best-practices`, `better-auth-security-best-practices`, `email-and-password-best-practices`, `organization-best-practices` | `npx skills add better-auth/skills --skill better-auth-best-practices --skill better-auth-security-best-practices --skill email-and-password-best-practices --skill organization-best-practices` |
| bundled with `drizzle-kit` | `drizzle`, `drizzle-generate`, `drizzle-hints`, `drizzle-migrations`, `drizzle-output-modes`, `drizzle-pull`, `drizzle-push`, `drizzle-responses-and-errors` | `bun x drizzle-kit skills` (run in the project, installs the whole Drizzle bundle) |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | `animation-vocabulary`, `emil-design-eng`, `review-animations` | `npx skills add emilkowalski/skills --skill animation-vocabulary --skill emil-design-eng --skill review-animations` |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `high-end-visual-design`, `redesign-existing-projects` | `npx skills add Leonxlnx/taste-skill --skill high-end-visual-design --skill redesign-existing-projects` |
| [mckinsey/vizro](https://github.com/mckinsey/vizro) | `dashboard-design` | `npx skills add mckinsey/vizro --skill dashboard-design` |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `design`, `ui-ux-pro-max` | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill design --skill ui-ux-pro-max` |
| [nuxt/ui](https://github.com/nuxt/ui) | `nuxt-ui` | `npx skills add nuxt/ui --skill nuxt-ui` |
| [onmax/nuxt-skills](https://github.com/onmax/nuxt-skills) | `nuxt`, `reka-ui` | `npx skills add onmax/nuxt-skills --skill nuxt --skill reka-ui` |
| [skilld-dev/vue-ecosystem-skills](https://github.com/skilld-dev/vue-ecosystem-skills) | `vue-router-skilld`, `vue-test-utils-skilld` | `npx skills add skilld-dev/vue-ecosystem-skills --skill vue-router-skilld --skill vue-test-utils-skilld` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `web-design-guidelines` | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` |
| [vuejs-ai/skills](https://github.com/vuejs-ai/skills) | `create-adaptable-composable`, `vue-best-practices`, `vue-debug-guides`, `vue-testing-best-practices` | `npx skills add vuejs-ai/skills --skill create-adaptable-composable --skill vue-best-practices --skill vue-debug-guides --skill vue-testing-best-practices` |
| [vueuse/skills](https://github.com/vueuse/skills) | `vueuse-functions` | `npx skills add vueuse/skills --skill vueuse-functions` |
| [wshobson/agents](https://github.com/wshobson/agents) | `tailwind-design-system`, `typescript-advanced-types` | `npx skills add wshobson/agents --skill tailwind-design-system --skill typescript-advanced-types` |

`nuxt` exists in both `antfu/skills` and `onmax/nuxt-skills` under the same name: install
one, or install the second into a renamed folder.
