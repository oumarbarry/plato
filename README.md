# plato

plato is a starter kit for building apps with Claude Code. It holds two things:

- **A framework**: a fixed pipeline that takes a project from an idea to a
  shipped app. Idea, then a PRD (product requirements document), then a full
  plan, then a one-shot execution, then a design pass, then ship.
- **Starter templates** for web (Nuxt 4) and mobile (Flutter by default,
  native Android and iOS when a project needs them).

Projects copy from plato. Nothing is built inside it.

## How it works

The main Claude Code session acts as the **orchestrator**. It plans, routes
work to subagents on the model tier that fits each task (Opus, Sonnet or
Haiku), and validates every result. It writes no feature code itself.

The pipeline has six phases, run in order, each with a gate:

| Phase | What happens | Gate |
| ----- | ------------ | ---- |
| 0. Frame | Pick the stack, copy the matching template | The copied template boots |
| 1. PRD | Interactive interview, every decision locked in `docs/PRD.md` | You approve the PRD |
| 2. Plan | Full plan in `docs/plans/`, one checkable done-condition per task | Every PRD step maps to a task |
| 3. Execute | Subagents implement in parallel, the orchestrator verifies each task | Tests and typecheck green |
| 4. Design | Design system first, then a visual pass on every screen | Screenshots of every state |
| 5. Ship | Deployment checks with command output as evidence | One final review by you |

All state lives on disk (`docs/plans/ACTIVE.md` in the project), so a dropped
session resumes where it stopped.

Details: [framework/PROCESS.md](framework/PROCESS.md) (the pipeline) and
[framework/ORCHESTRATOR.md](framework/ORCHESTRATOR.md) (delegation, model
tiers, blocker triage). Binding rules for every project are in
[CLAUDE.md](CLAUDE.md).

## Requirements

- [Claude Code](https://claude.com/claude-code)
- The [Superpowers](https://github.com/obra/superpowers) plugin for Claude
  Code. The framework calls its skills (brainstorming, writing plans,
  test-driven development, verification) at each phase.
- The toolchain of the template you pick: [Bun](https://bun.sh) for web,
  [Flutter](https://flutter.dev) for mobile, Xcode or Android Studio for the
  native templates. The web templates also use Docker for their dev database
  and [just](https://github.com/casey/just) as their task runner.
- Optional, for the design phase (Phase 4): the `impeccable` and
  `ui-ux-pro-max` skills, plus a browser-automation skill such as
  `agent-browser` to check the running app.

## Getting started

1. Clone plato somewhere on your machine:

   ```sh
   git clone https://github.com/oumarbarry/plato.git
   ```

2. Create a folder for your project and open a Claude Code session in it.
3. Paste the prompt from [framework/KICKOFF-PROMPT.md](framework/KICKOFF-PROMPT.md),
   with the path to your plato clone and one paragraph describing your project.

The session reads the framework, copies the right template into your project
folder and starts the PRD interview.

## Templates

| Path | Stack | When |
| ---- | ----- | ---- |
| [templates/web/nuxt-ui-app](templates/web/nuxt-ui-app) | Nuxt 4, Nuxt UI, Better Auth, Drizzle, PostgreSQL | Default web starter |
| [templates/web/shadcn-vue-app](templates/web/shadcn-vue-app) | Nuxt 4, shadcn-vue, Tailwind v4, Better Auth, Drizzle | When the design calls for shadcn |
| [templates/mobile/flutter/app](templates/mobile/flutter/app) | Flutter, Riverpod, go_router, Dio | Default mobile starter |
| [templates/mobile/android/android-app](templates/mobile/android/android-app) | Kotlin, Jetpack Compose | Only when a project needs native Android |
| [templates/mobile/ios/ios-app](templates/mobile/ios/ios-app) | Swift, SwiftUI | Only when a project needs native iOS |

Each template README lists the agent skills it was built with and how to
install them.

## Scripts

- `scripts/adb-lock.sh`: a lock for shared Android devices, so several agent
  sessions on one machine don't fight over the same phone. Usage and rules are
  in [CLAUDE.md](CLAUDE.md).

## License

[MIT](LICENSE)
