# AI Workflow Rules

## Approach

This is a 1-hour, time-boxed hackathon build. Work spec-by-spec from `context/specs/`, in order, without skipping ahead — but do not apply multi-day-project ceremony (no per-unit git branches, no external code review tool, no long verification cycles). Speed and a working end-to-end demo outrank polish.

## Scoping Rules

- Build one spec file at a time, in the numbered order in `context/specs/00-build-plan.md`.
- Do not start Unit N+1 until Unit N's checklist passes, unless time is nearly out — in that case, jump to whichever remaining unit is highest priority per `project-overview.md`.
- Do not add anything listed under "Out of Scope" in `project-overview.md`, even if it would be quick to add. Time saved there goes into the priority list instead.

## When to Split or Merge Work

- If a step starts requiring a backend, database, auth, or external paid API key, stop — that's out of scope, not a missing unit.
- Small, always-together changes (e.g., wiring the risk badge color to the risk value) stay inside one unit rather than being split further. Time-boxing favors fewer, slightly larger units over many tiny ones.

## Handling Missing Requirements

- If something is ambiguous (e.g., exact shelter coordinates), pick the most plausible real-world value for the named region and note the assumption briefly in `progress-tracker.md`. Do not stop to ask — there's no time for a round trip.
- Never invent scope not described in `project-overview.md`.

## Protected / Do-Not-Touch

- Do not add any SMS/USSD-related code, files, or dependencies, even behind a flag or as a stub.
- Do not add a backend, database, or auth library "just in case."

## Keeping Docs in Sync

- Update `progress-tracker.md` after each unit — one or two lines is enough given the time budget.
- If an architectural decision changes mid-build (e.g., switching from straight-line to OSRM routing), note it under Architecture Decisions in the tracker.

## Before Moving to the Next Unit

1. The unit's own checklist in its spec file is met.
2. The app still loads with no console errors.
3. No invariant in `architecture.md` was violated.
