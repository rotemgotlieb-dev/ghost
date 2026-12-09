# Ghost

Ghost watches your design system in production. You pick the canon. Ghost measures the drift. You decide what matters.

**Live:** https://ghost.rotemgotlieb.com · **Case study:** https://www.rotemgotlieb.com/work/ghost.html

Designers read Figma and engineers read React, so the two drift apart. Ghost compares what production renders against the design source and reports a token diff: which rule broke, where, and what to change. A pixel diff only says that something changed.

## Status

This is a working product demo on prepared data, and the site says so on every product screen.

- The scans are prepared data sets (`data/`), not live reads of a Figma file.
- The fix flow's steps (diagnose, patch, verify) are scripted in this version.
- `/status` checks the app on each load; the database, cache and Figma probes are not wired yet and report `unknown`.
- A live scan that reads a real Figma file and a real production page is in progress and is not part of this build.

## What to look at

- `/scan/meridian-001` (also at `/demo`): one scan report. Seven findings ranked by severity, a comparison slider with side by side, overlay and drift timeline views, and the fix flow.
- `/scan/atlas-042`: the triage queue for a full scan of 247 findings (`components/triage/`, `lib/triage/store.ts`). You work through findings one at a time, by keyboard or pointer. Closing a finding as intentional or as a false positive requires a reason, the store refuses any verdict that does not match the finding's status, and every decision is appended to that finding's history.
- `/demo/overview`: a design system's health over time.
- `/process`, `/changelog`, `/status`: what is being built and what the code really does today.

## Stack

Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui on Base UI, Zustand, Zod, Motion, Recharts. Vitest with Testing Library and fast-check for unit tests, Playwright for end-to-end tests, Lighthouse CI for performance and accessibility budgets. Hosted on Vercel.

## Run it

Needs Node 22 and pnpm 9.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Checks

```bash
pnpm verify       # typecheck, lint, unit tests, end-to-end tests
pnpm pre-deploy   # 8 gates: format, lint, typecheck, unit, build, e2e, no suppressions, no banned words
```

Last local run (2026-12-08, `pnpm pre-deploy`, all 8 gates green): 92 unit tests in 23 files, 27 end-to-end tests. CI runs lint, typecheck, unit, build and end-to-end jobs on every push to `main`, and a separate Lighthouse workflow holds seven routes to 0.95 or better in all four categories (median of 3 runs).

## How it was built

I designed and built Ghost solo, with Claude Code writing most of the code under my direction. The rules I hold it to are in the repo:

- `CLAUDE.md`: stack facts, the engineering bar and the strings that may not change without an explicit ask.
- `.claude/rules/`: deploy, theme, verify and voice rules, loaded when a task touches them.
- `.claude/immune.md`: one line for each failure that reached production or nearly did, read before review.
- `.claude/learnings.md`: what each step shipped and what surprised me.

Two of the rules: zero `any` and zero suppressions, and every UI change gets a screenshot that someone reads before it ships. Tests check that an element exists, not that it looks right.

## Rights

Shared for review. All rights reserved.
