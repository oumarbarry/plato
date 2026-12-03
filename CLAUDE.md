# CLAUDE.md for plato

plato is a template and orchestration hub for your projects.
It holds the **starter templates** and the **framework** that takes any project from
idea → PRD → full plan → one-shot implementation → ultimate design → ship.

Nothing in here is a product. Projects **copy from** plato; they never build inside it.

## Layout

```
templates/
  web/nuxt-ui-app/          Nuxt 4 + Nuxt UI (default web starter)
  web/shadcn-vue-app/       Nuxt 4 + shadcn-vue + Tailwind v4 (alt web starter)
  mobile/flutter/app/       Flutter starter (DEFAULT mobile path)
  mobile/android/android-app/   native Android (Compose) — later, for apps that need it
  mobile/ios/ios-app/           native iOS (Swift) — later, for apps that need it
framework/
  PROCESS.md                The A→Z pipeline. Read this first in any project session.
  ORCHESTRATOR.md           Multi-model delegation protocol (Opus 5.5 plans, tiers execute).
  KICKOFF-PROMPT.md         The prompt to paste into a fresh project session.
```

## Binding rules for every project

- **Framework first.** A project session starts by reading
  `framework/PROCESS.md`
  and follows its phases in order: Frame → PRD → Plan → Execute → Design → Ship.
  No code before the PRD is locked. No design pass before the logic is done.
- **Orchestrator paradigm.** The main session runs Opus 5.5 as orchestrator:
  it plans, routes, validates, and writes no feature code itself. Subagents
  run on Opus 5.5, Sonnet 5.5 or Haiku 5.5 depending on the task. Protocol:
  `framework/ORCHESTRATOR.md`.
- **State on disk, never only in context.** The active plan is the project's
  `docs/plans/ACTIVE.md` (inside the project, not in plato). A dropped session
  must cost nothing.
- **Web stack:** Nuxt 4, copied from
  `templates/web/` (nuxt-ui-app by default,
  shadcn-vue-app when the design calls for shadcn). **Admin routes are `ssr: false`**
  — `routeRules: { '/admin/**': { ssr: false } }` in `nuxt.config.ts`, always.
- **Mobile stack:** **Flutter by default** (speed) from
  `templates/mobile/flutter/app`.
  Go native (android-app / ios-app templates) only when a project demonstrably
  needs it; plan the Flutter→native migration then, not preemptively.
- **No default ports, ever.** Many agents run many projects concurrently on this
  machine — same stacks, dockerized where it matters. Default ports (3000, 5432,
  9000/9001…) WILL collide. Every project picks its own host ports at bootstrap
  (dev server, Postgres, MinIO, …) via the `.env` overrides the templates already
  expose.
- **Tool choice = performance, not popularity.** GitHub stars are one signal, not a
  verdict. Pick the best-engineered compromise for the job (e.g. desktop shells:
  electrobun over tauri/electron-vite — the compromise between the two; and never
  Java for desktop). When two tools tie, take the one correct on edge cases.
- **Templates evolve.** When a project improves something generic (auth flow, CI,
  scripts, module layout), consider backporting it to the template here.
- **Shared physical devices (adb phones, etc.): lock required.**
  Several agent sessions run at the same time on this machine, and a device
  has a single global state (dark mode, foreground app, reverse ports).
  CANONICAL lock (set by the user, shared by all sessions):
  `scripts/adb-lock.sh acquire|release <serial> <project>`
  (The path is relative to the plato repo root.)
  Rules (updated 2026-07-24):
  - Hold the lock ONLY during interaction bursts (tap, install, screenshot,
    launch, uimode, reverse), never during builds, tests or code writing.
    `release` as soon as each burst ends.
  - TTL 300 s: a lock older than that is stolen automatically. Refreshing is
    implicit: `acquire` again before EVERY burst (no long hold, no renew).
  - Before `release`, put the device back to a neutral state if you changed it
    (`cmd uimode night no`, `adb reverse --remove-all`, app closed).
  - An agent waiting for the lock waits. It never forces its way in.
  - Each orchestrator passes this rule on to every subagent that touches a
    phone.
