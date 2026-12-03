# PROCESS — idea → shipped, one shot

The pipeline every project follows. Phases run **in order**; each has a
gate. Phase 1 is the only interactive one — from Phase 2 on, the run is
autonomous (blockers are triaged per `ORCHESTRATOR.md`, user-only questions
batched at checkpoints). The single review happens at the end of Phase 4.

```
0 FRAME → 1 PRD (interactive) → 2 PLAN → 3 EXECUTE (one shot) → 4 ULTIMATE DESIGN (autonomous) → 5 SHIP + review
```

## Phase 0: Frame

Set the frame before anything else:

1. Read the project dir. Greenfield or brownfield? What exists already?
2. Pick the stack and **copy the starter from
   `templates/` in the plato repo**
   (paths + defaults in the plato repo's `CLAUDE.md`:
   web = nuxt-ui-app by default, mobile = Flutter by default, admin routes
   `ssr: false`).
   Copy — don't symlink, don't build inside plato. Then `git init` if needed,
   rename/rebrand the template (package name, app id, README).
3. Create `docs/` and `docs/plans/` in the project.

**Gate:** the project runs as-copied (dev server boots / app builds) before any
feature work.

## Phase 1 — PRD (interactive: refine, then LOCK)

Invoke `superpowers:brainstorming` first. Interview the user to refine every
aspect — scope, users, features, data, platforms, monetization, non-goals.
Batch questions; don't drip-feed. Then write **`docs/PRD.md`**:

```
# <PROJECT> — PRD (<year>)
## 0. Locked decisions        ← numbered D1..Dn; cite, never reopen
## 1. Architecture & stack    ← template used, deviations, admin ssr:false
## 2. Repository layout & code rules
## 3. Users & auth            ← roles, RBAC
## 4. Data shapes             ← entities, EXISTS vs NEW
## 5. API spec                ← surfaces: /api/app/v1/** (mobile) · /api/** (web) · /api/admin/**
## 6. Feature spec            ← per-surface functional scope
## 7. Non-functional          ← perf, security, i18n, offline…
## 8. Out of scope (v1)       ← explicit, dated
## 9. Build order             ← numbered steps; this becomes the plan skeleton
## 10. Decision log           ← every open question RESOLVED and LOCKED
```

Every open question ends **LOCKED** in §10 with a number. Later phases cite the
number instead of re-asking. **Gate:** user says the PRD is good. This is the
last mandatory interaction until final review.

## Phase 2 — Plan (A→Z, complete before any code)

Invoke `superpowers:writing-plans`. From PRD §9, produce:

- **`docs/plans/ACTIVE.md`** — source of truth for the whole run:

```
# ACTIVE PLAN — <PROJECT>
Status line: current frontier, blocked-on list.
Resume rule: continue from the first unverified task.
Scope: docs/PRD.md §9 build order. Decisions D1..Dn LOCKED — cite, don't reopen.

## Phases
- [ ] **P1 — <name>** (tier, plan file) — done-condition
- [ ] ...

## Decision log        ← rulings made during the run, dated
## Parked questions    ← user-only blockers awaiting next checkpoint
## Deferred            ← recorded out-of-scope follow-ups
```

- One **`docs/plans/P<n>-<name>.md`** per phase: full spec, tasks with
  per-task done-conditions, test expectations — executable by a subagent
  without asking anything.

Plan **everything** A→Z, design pass and ship gate included, so Phase 3 never
stops to plan. **Gate:** every PRD §9 step maps to a plan task with a checkable
done-condition (goal-backward check, not vibes).

## Phase 3 — Execute (one shot, until the end)

Run the `ORCHESTRATOR.md` loop: dispatch background implementers in parallel,
validate each result with `superpowers:verification-before-completion`,
one atomic commit per validated task, update `ACTIVE.md` in real time.

- Logic first: backend → API contract → clients. UI in this phase is
  functional, not polished — polish is Phase 4.
- Blockers triaged per protocol; the fleet never stalls on one question.
- **Gate:** every done-condition verified, full test suite green, typecheck
  clean, `ACTIVE.md` shows all phases checked.

## Phase 4 — Ultimate design (autonomous, only after the logic is done)

Never start this while any Phase 3 task is unverified. Then make it gorgeous,
end to end, without asking:

1. **Design system first** — invoke `ui-ux-pro-max` (style, palette, fonts,
   UX rules for the product type) and `impeccable`; write the choices to
   `docs/DESIGN.md` so every screen ships from one system.
2. **Apply per platform** — dispatch design-pass agents screen by screen:
   - Web: nuxt-ui / shadcn-vue theming, motion, empty/loading/error states.
   - Flutter: dart/flutter MCP tools for widget-level polish.
   - iOS native: Xcode MCP (XcodeBuildMCP + Apple native MCP).
   - Also available when useful: claude-design MCP, open-design MCP.
3. **Verify visually** — drive the real app with `agent-browser` / `ego-browser`
   (web) or simulator screenshots (mobile): every screen, every state, light +
   dark. A design task's done-condition is a screenshot, not a claim.

**Gate:** visual sweep complete, no unstyled state left, builds still green.

## Phase 5 — Ship + review

1. **Deployment check**:
   build clean · tests pass · lint/typecheck clean · env vars present,
   no secrets committed · DB migrations applied/undrifted · auth configured for
   the target · smoke test against the built artifact. Mobile adds: signing,
   version/build bump, store validation dry-run.
   Report pass/fail per step **with command output as evidence**.
2. **Hand off for the one review**: summary of what shipped, decisions made
   during the run, parked/deferred items, and how to run it. User reviews;
   fixes loop back through mini Phase 3/4 cycles.
