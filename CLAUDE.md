@AGENTS.md

# Ghost · design-system reality scanner

Live: https://ghost.rotemgotlieb.com (Vercel Hobby, $0/mo · keep it that way). Portfolio piece, solo (Rotem). Repo: rotemgotlieb-dev/ghost-product.

## Stack facts (don't re-derive)

Next.js 16.2.9 App Router · React 19.2.4 · TS strict · Tailwind v4 (@theme in app/globals.css) · motion/react (NOT framer-motion) · dark theme via `.dark` on html · Lenis on marketing routes only · pnpm 9.

## Engineering bar (hard)

- Zero `any`, zero suppressions (eslint-disable / @ts-expect-error / @ts-ignore / @ts-nocheck all forbidden). Fix the cause.
- Every UI change gets a screenshot that someone READS before it ships. Tests check existence, not pixels · that gap shipped a broken hero once.
- Gates before deploy: `pnpm pre-deploy` (8 gates, ~35s).

## Token economy (standing)

- Thorough reasoning, terse output. No preamble/restatement/closing fluff.
- Don't re-read unchanged files; no open-ended grep/glob; tail all command output.
- Screenshots element-scoped, ≤5 per verify cycle.
- Research → background workflow; builds/fixes → manual. Lookup subagents → haiku.
- Minimal thinking on mechanical tasks. Suggest /clear at task boundaries.
- On compaction: keep file paths, active plan, error trace; drop raw output + dead paths.
- Memory: this file ≤150 lines + on-demand .claude/rules/ via trigger index; lessons appended ≤10 lines to topical files; failures to .claude/immune.md (read at review only).

## Trigger index

| Before…                                     | Read                                        |
| ------------------------------------------- | ------------------------------------------- |
| deploying / touching Vercel, DNS, CI        | .claude/rules/deploy.md                     |
| writing user-facing copy or commit messages | .claude/rules/voice.md                      |
| verifying UI / closing a task               | .claude/rules/verify.md + .claude/immune.md |
| editing theme, tokens, globals.css          | .claude/rules/theme.md                      |
| writing changelog/learnings/sprint docs     | .claude/learnings.md (style reference only) |

## Locked strings (never edit without explicit ask)

- H1: "Ghost watches your design system in production. You pick the canon. Ghost measures the drift. You decide what matters."
- Footer: "Built solo. Hire signal: rotem.gotlieb@gmail.com"
- Demo banner: "This is a live demo on prepared data. Connect Figma to scan your own."
- Tab titles in lib/tab-title.ts ("Scan did not complete · Ghost", not "failed").
- Demo stats: "7 deviations detected. 18 tokens read. 312 nodes walked."
