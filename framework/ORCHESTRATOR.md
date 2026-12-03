# Orchestrator

How work is delegated for long-running tasks, in any project. The main
session (Opus 5.5) plans, routes and validates; subagents on the tier that
fits each task do the work. Battle-tested on a production backend + iOS app.

## Roles

| Role | Model (`Agent` alias) | ID | Effort | Gets |
|------|-----------------------|----|--------|------|
| **Orchestrator** | main session | `claude-opus-5-5` | `high` (`xhigh` for planning a big project) | Owns the plan: splits work, writes the executable spec each subagent receives, routes, validates every result. Writes no feature code. |
| **Hard implementer** | `opus` | `claude-opus-5-5` | `high` / `xhigh` | Architecture, tricky logic, debugging, cross-file reasoning, anything security or money related. |
| **Implementer** | `sonnet` | `claude-sonnet-5-5` | `medium` (`high` if it struggles) | Well-specified features, tests against a clear spec, most day-to-day code. The default tier. |
| **Grunt + scout** | `haiku` | `claude-haiku-5-5` | `low` | Mechanical edits, renames, formatting, boilerplate, bulk find/replace, and read-heavy exploration (sweeping files, summarizing logs or docs) whose conclusion feeds the orchestrator. |

All three have a 1M context window and 128K output, so context size no longer
decides the tier: difficulty does.

Routing rule: **start at the cheapest tier that can plausibly do it.** Promote
a tier only when the cheaper one fails validation, and record why in the plan
file (so the same task isn't misrouted twice).

**Always pass `effort` explicitly** in the dispatch. Opus 5.5 and Haiku 5.5
default to `medium`, Sonnet 5.5 to `high`: relying on defaults gives
inconsistent quality across tiers.

**Cost** (per million tokens, input / output): Opus 5.5 $4 / $20, Sonnet 5.5
$2 / $10, Haiku 5.5 $0.10 / $0.50. Haiku is ~40× cheaper than Opus, so push
every mechanical or reading job down to it. Keep the orchestrator's output
lean: rulings and dispatches, not prose.

**Why delegate when the orchestrator is already Opus:** separate contexts.
Each subagent runs in its own background context, so the main loop's context
stays small, its prompt cache survives, and independent tasks run in parallel.
Never collapse this into switching `model` mid-loop: that invalidates the
whole cache.

## Superpowers is mandatory

Every agent invokes the relevant Superpowers skill *before* acting. The
orchestrator enforces this in the task prompt it hands down:

- **Orchestrator**, before planning: `superpowers:brainstorming`, then
  `superpowers:writing-plans`.
- **Orchestrator (validator)**, before accepting any result:
  `superpowers:verification-before-completion` (evidence, not assertions).
- **Opus / Sonnet**, before writing code: `superpowers:test-driven-development`
  (test first, watch it fail, minimal code to pass). Bugs go through
  `superpowers:systematic-debugging` first.
- **Haiku**: no process skill for mechanical edits or scouting, but its output
  is still validated by the orchestrator.

If a skill applies, the agent uses it. Not negotiable.

## Long-running execution loop

The point is to run work that outlives a single turn. The orchestrator drives
this loop:

1. **Plan**: brainstorm, then a written plan with independent, checkpointed
   tasks (`superpowers:writing-plans`). Each task states its own
   done-condition.
2. **Dispatch**: spawn implementers as **background agents** (`Agent` with
   `run_in_background: true`). Independent tasks go out in parallel in one
   message. For large fan-out (migrations, audits, per-file sweeps), use a
   `Workflow` script with `pipeline()`.
3. **Validate**: as each agent reports back, the orchestrator runs
   `superpowers:verification-before-completion` against the stated
   done-condition. Pass: accept, update the plan, commit. Fail: re-dispatch
   with the failure, promoting a tier if needed.
4. **Pace**: when waiting on external state the harness can't notify on,
   `ScheduleWakeup` (1200s+ for idle ticks) keeps the loop alive across turns.
   Harness-tracked background work re-invokes automatically: don't poll it.
5. **Repeat** until every task's done-condition is verified.

State lives in the plan file, not in context, so a compaction or resume picks
up exactly where it left off. For a single agent's own long turn, rely on the
harness's built-in compaction rather than letting its transcript grow
unbounded.

## Long-running + resumable (connection drops are normal)

A dropped session must cost nothing:

- **All orchestration state lives on disk.** The active plan is the project's
  **`docs/plans/ACTIVE.md`**: tasks with checkboxes, a done-condition per task,
  a decision log, and a parked-questions section. Update it the moment a task
  changes state (dispatched / validated / failed / promoted), not at the end
  of the run.
- **On every session start or resume: read `docs/plans/ACTIVE.md` first**, then
  continue from the first unverified task. Never re-plan finished work; never
  re-ask a question whose answer is in the decision log.
- **Each validated task = one atomic commit** (plan-file update included), so
  git history is a second resume point. Run the project's test gate before
  committing.

## Questions during a long run

A background subagent can't ask the user (its final message goes to the
orchestrator, not the user), and stalling the fleet on one question kills the
throughput the fleet exists for. So:

**Subagents never ask and never stall.** If blocked, an agent returns a
structured blocker instead of guessing or waiting:

```
BLOCKED: <what's needed>
Options: <A, B, …>, recommend <X> because <why>
Default if unanswered: <what I'll do at the checkpoint>
```

**The orchestrator triages each blocker, in this order:**

1. **Answerable from the plan, the code, or convention?** Answer it, record the
   decision, re-dispatch. Most "questions" are this, not user-only.
2. **Reversible and within the original request?** Take the agent's default,
   mark it revisitable in the plan, proceed. (Don't ask permission for work that
   already follows from the ask.)
3. **Genuinely user-only** (irreversible, a scope change, an external
   credential, or a taste call)? Park *only that task* and keep the rest of the
   fleet running.

**Parked questions are batched, not drip-fed.** Collect the user-only blockers
and ask them together with `AskUserQuestion` at the next checkpoint: one
interruption, not one per task. Each answer is written to the plan file so a
resume or compaction never re-asks. Only a blocked task's dependents wait;
independent work never pauses for someone else's question.

## Dispatch template

What the orchestrator puts in each subagent prompt (and in the `Agent` call:
`model` alias + `effort`):

```
Task: <one task from the plan, full spec up front, no drip-feeding>
Tier: <opus|sonnet|haiku>, effort <high/xhigh | medium | low>
Skill: invoke <superpowers skill> before writing any code
Constraints: do only what's asked, no unrequested refactors, helpers, or abstractions
Done when: <the exact, checkable condition the validator will test against>
Return: <artifact path + evidence the done-condition is met>
```

Give the whole task in one turn: hard or long-horizon work degrades when the
spec is revealed piecemeal. Agents return raw results (path + evidence), not
prose. The orchestrator does the talking.
