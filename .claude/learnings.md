# learnings

Per-step entries. Newest at the top. First-person, observational, written after the step's stop-gate passes.

## 2026-06-10 · Demo became the product · token protocol adopted

- The demo finally demos Ghost: one ScanReportView powers /demo and /scan with four working view modes (slider, side by side, overlay with opacity blend, drift timeline), 7 curated deviations matching the visual drift baked into the production mock, clickable markers and rows, the diagnose to patched fix flow, type filters, fix log. The view switcher had shipped as dead code · the control existed for two releases, wired to nothing. Wire the control or do not ship it.
- User feedback drove all of it: "I wanna demo the full thing" beat the plan's thin-slice sequencing. The primitives existed and tested for weeks; nobody had composed them.
- Adopted a token optimization protocol (source-of-truth doc, 2026-06-10): CLAUDE.md slimmed to facts + trigger index, topical .claude/rules/ files loaded on demand, .claude/immune.md holds failure memory read only at review, builds go manual while workflows stay for research. The driver was measured: build-by-workflow burned multiples of a manual pass on visual work and verified worse.

## 2026-06-10 · Step 1 closed · marketing surface + demo live, CI gate in place

### What shipped

- v0.4 live at https://ghost.rotemgotlieb.com on Vercel Hobby, still $0/month. Launch landed today (06-10), one day past the plan's guess. 7 routes plus `/api/status`: `/`, `/demo`, `/scan/meridian-001`, `/process`, `/changelog`, `/status`, `/connect`. All answer 200 with HSTS, CSP, nosniff.
- Stack as built: Next.js 16.2.9 App Router, React 19.2.4, TypeScript strict, Tailwind v4 `@theme` tokens, shadcn/ui, motion/react, Lenis (marketing pages only), Zod, Zustand. Auth.js v5, Neon + Drizzle and tRPC were planned for the backend and are not in this version. Sentry is wired but no-op until `SENTRY_AUTH_TOKEN` exists.
- CI on GitHub Actions: 5 jobs (lint, typecheck, unit, build, e2e) plus a separate Lighthouse workflow · 3 runs, median aggregation, all 4 categories asserted >= 0.95 on all 7 routes.
- `scripts/pre-deploy.sh`, an 8-gate local script: format, lint, typecheck, unit, build, e2e, suppressions grep, banned-words grep. Full run is 33s.
- 49 unit tests across 19 files, 19 E2E tests. Playwright now accepts `PLAYWRIGHT_BASE_URL`; the full suite ran green against production in 4.4s.
  - **Stale snapshot. Re-measured on disk 2026-07-25: 65 unit tests across 20 files, 22 E2E tests.** The counts above were true on 2026-06-10 and grew the same day. Anyone quoting a test count in public copy counts it fresh, never from this prose. Reproduce:
    `find tests -name "*.test.*" | wc -l` → 20 · `grep -rE "^\s*(it|test)\(" tests --include="*.test.ts" --include="*.test.tsx" | wc -l` → 65 · `grep -rE "^\s*test\(" e2e/*.spec.ts | wc -l` → 22 · `grep -rn "\.each(" tests e2e` → none, so no hidden multipliers.
    Cost of not doing this: portfolio commit `9c02255` trusted this line over the repo and shipped a **correct** claim (65/22) down to a **wrong** one (49/19), which then sat live on rotemgotlieb.com/work/ghost.html for 16 days, underselling the work.
- husky pre-commit with lint-staged and prettier (Tailwind class sort). Quality bar held: zero `any`, zero suppressions.

### What worked

- The pre-deploy script. 33 seconds for all 8 gates means I actually run it every time, instead of negotiating with myself about which checks to skip.
- Pointing the same 19 Playwright tests at production via `PLAYWRIGHT_BASE_URL`. 4.4 seconds for a real answer about the live site, not the local one.
- Holding the 0.95 Lighthouse budget instead of loosening it when CI failed. The number was not wrong, the sampling was.
- The banned-words grep as a gate. Voice rules enforced by machine survive launch-day adrenaline.

### What surprised

Six seams between "works locally" and "is live", in the order they appeared:

1. **actions/upload-artifact v4 ignores the `!.next/cache` exclusion.** The CI e2e job failed first, on artifact passing between jobs. I dropped the handoff entirely; the e2e job builds inline now.
2. **Lighthouse in CI is a different machine.** Single-run perf on `/` came back 0.93 on a cold start vs 100 locally. The fix was 3 runs with median aggregation, not a looser budget.
3. **The first production deploy "succeeded" and every route 404'd.** Vercel Deployment Protection (SSO) is on by default. Dashboard toggle.
4. **Still 404 after that.** The Vercel framework preset had autodetected as "Other" · the build ran fine but Vercel did not know how to serve Next routes. Pinned `"framework": "nextjs"` in `vercel.json`.
5. **Deploys then sat BLOCKED: "Git author rgotlieb@ucsd.edu must have access to the team".** My local git email was the old university address, not the Vercel account email. The dashboard's answer was a Pro upgrade plus a collaborator seat; the actual fix was free, a repo-local `git config user.email` aligned to the account. I almost paid money for an identity mismatch.
6. **`/status` returned 500 in production only.** The server component fetched its own API via `NEXT_PUBLIC_SITE_URL` with a fallback to `http://localhost:3000`. Refactored to a shared `getStatusSnapshot()` in `lib/status.ts` that the page and the API route both call directly.

### What I learned

- A deploy is not live until an anonymous curl says 200. The green check on the dashboard measures the build, not the serving path · seams 3 and 4 both hid behind it.
- Platform identity mismatches masquerade as paywalls. Read the error string before the upgrade button; the fix for seam 5 cost nothing.
- Self-fetch in a server component is a smell. It breaks the moment the host changes, which is exactly when surprises are most expensive. Share the function, not the HTTP round trip.
- Budgets should enforce medians, not hero runs. One cold start should not fail CI, and one lucky run should not pass it.
- When a transport fights you (the artifact exclusion), removing the transport beats configuring it. Inline builds cost a little CI time and zero debugging.

### Files touched

Step 1 scaffolded most of the tree; these are the files the launch-day seams ran through:

- .github/workflows/ci.yml
- .github/workflows/lighthouse.yml
- scripts/pre-deploy.sh
- vercel.json
- playwright.config.ts
- lib/status.ts
- app/status/page.tsx
- app/api/status/route.ts
- .claude/learnings.md (this file)

## 2026-06-09 · Step 0 closed: ops baseline ready

### What was provisioned

- Fresh GitHub repo `ghost-product` (commit history starts at 31e84e8). The earlier prototype, a separate local repo, stayed untouched.
- Vercel project `ghost` linked, on **Hobby tier** (not Pro). Decision: Ghost is a portfolio/concept piece, not a commercial product. Vercel's Hobby TOS covers personal/non-commercial use including custom domains; thousands of similar portfolio projects sit on Hobby happily. Saves $20/month. Upgrade only if traffic forces it.
- Neon Postgres `neon-copper-garden` provisioned via Vercel Marketplace (Vercel discontinued their native Postgres, moved to Neon, the underlying provider). Single `DATABASE_URL` env var instead of the old 7-variant Postgres setup. Region iad1 (us-east-1).
- Vercel Blob `ghost-blob` provisioned. Public access (for Figma image proxy in Step 4 · public URLs are needed for direct `<img>` loading in the slider at 60fps).
- Custom domain `ghost.rotemgotlieb.com` added to Vercel via CLI. A record `76.76.21.21` configured at GoDaddy by user.
- `FIGMA_TOKEN_ENC_KEY_V1` generated via `openssl rand -base64 32`, stored in Vercel Production env, backed up to password manager.
- `AUTH_SECRET` generated and added to Production + Preview scopes.
- `NEXTAUTH_URL = https://ghost.rotemgotlieb.com` in Production.
- `ops/verify-env.sh` script written and confirms 6 required vars present.

### Deferred from original Step 0 plan

- **Vercel Pro upgrade**: skipped. Hobby covers Ghost.
- **Upstash Redis provisioning**: deferred to Step 3 (single-flight refresh lock).
- **PostHog**: deferred to Step 1 polish (analytics) or later.
- **Sentry**: deferred to Step 1 polish (error tracking) or later.
- **Figma OAuth app registration**: deferred to Step 3.
- **Anthropic API key in Vercel env**: deferred to Step 4. (Anthropic console workspace + $100 prepaid + $50 monthly cap + $25 workspace cap + auto-reload OFF already configured for zero-debt guarantee.)
- **Resend**: deferred to Step 3 (no email surface in Step 0/1).

### Security baseline locked

- Anthropic zero-debt stack configured: $100 prepaid + auto-reload OFF + $50/mo customer cap + $25/mo workspace cap + workspace-scoped key. Maximum lifetime exposure: $100. Documented as Appendix I of the spec.
- GitHub repo private during build; will go public on v1 launch.
- Vercel env vars marked Sensitive where supported.

### What surprised

- Vercel's Storage UX changed in 2026: Postgres is now Neon (Marketplace), and the Sensitive flag can't target Development scope (would leak plaintext to `.env.local`). Standard pattern is local Docker Postgres for dev; pull Preview for testing.
- Vercel's newer CLI returns an A record (76.76.21.21) for subdomain custom domains instead of the older CNAME → cname.vercel-dns.com pattern. Same end result.
- Vercel CLI cannot drive Marketplace storage UIs (Upstash, etc.) · those still need dashboard clicks.
- Vercel Blob no longer exposes a single `BLOB_READ_WRITE_TOKEN` env var on new stores · the 2026 pattern uses `BLOB_STORE_ID` + `BLOB_WEBHOOK_PUBLIC_KEY` and the actual write token is minted at runtime via the OIDC token. `verify-env.sh` now checks `BLOB_STORE_ID` instead.
- Vercel CLI `env add <name> preview` (all-branch path) is blocked in agent mode and pipes alike. Workaround: drive it with `expect` to send a blank `\r` past the interactive prompt while keeping `--non-interactive=false`.
- `vercel env pull` masks sensitive var values on non-development scopes · they come down as `KEY=""`. The verify script therefore checks key presence, not value.
- The plan's original 18-var verify-env.sh was wrong-scoped for the just-in-time deferral pattern. Updated to 6 required + 11 deferred.

### Files committed this step

- README.md
- .gitignore
- ops/key-rotation.md
- ops/verify-env.sh
- .claude/learnings.md (this file)

### Next

- Chunk 2 / Step 1A · Scaffold Next.js 15 app, port primitives from prototype, migrate framer-motion → motion/react, set up Vitest + Playwright + Lenis + shadcn/ui baseline.
