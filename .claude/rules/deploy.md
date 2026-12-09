# Deploy rules

Ritual: `pnpm pre-deploy` green → commit → push → wait CI+Lighthouse green → `vercel --prod --yes` → curl all 8 routes for 200 → screenshot live home+demo and READ them.

- Deploy via user's local Vercel CLI. Production deploys need explicit user go-ahead (classifier blocks otherwise).
- Repo-local git identity is `Rotem Gotlieb <rotem.gotlieb@gmail.com>` · matches the Vercel account. Global git email is the old UCSD address; any NEW repo on this Vercel account will hit BLOCKED deployments ("Git author must have access to the team") until its local config is aligned. The dashboard upsells Pro for this; the fix is free.
- `vercel.json` pins `"framework": "nextjs"` · without it the project autodetects "Other": build passes, every route 404s.
- Deployment Protection must stay OFF (public site). If routes 404 with `x-vercel-error: NOT_FOUND`, check protection + framework preset first.
- CI: 5 jobs + Lighthouse workflow (3-run median, ≥0.95 all categories, 7 routes). upload-artifact v4 ignores `!.next/cache` exclusions · e2e builds inline instead.
- Sentry source maps skip with a warning until SENTRY_AUTH_TOKEN exists (intended).
- Prod E2E: `PLAYWRIGHT_BASE_URL=https://ghost.rotemgotlieb.com pnpm test:e2e`.
- DNS: GoDaddy A record 76.76.21.21. Money: Hobby tier, no Pro, no paid add-ons, ever, without asking.
