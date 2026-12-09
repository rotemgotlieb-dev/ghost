# Verify rules (UI work)

- Functional tests + Lighthouse never look at pixels. Every UI change: screenshot, then READ the image and judge it. Element-scoped shots, ≤5 per cycle.
- Screenshot script pattern (repo deps from /tmp): `createRequire('<repo>/package.json')` then `require('@playwright/test')`.
- Kill stale dev server first: `lsof -ti:3000 | xargs kill -9`.
- Dev overlay "1 Issue" = React dev wanting eval() under our strict CSP · dev-only, not a prod bug.
- E2E contracts that must survive any demo/scan rebuild: banner text, h1 /Meridian/, [data-testid=comparison-slider], [data-testid=audit-log], "scan · meridian-001", tab title "Scan complete · 7 deviations · Ghost", view-mode button names, hero CTA accessible names exactly "See the demo" / "Connect your Figma".
- A11y on decorative panel copies: aria-hidden + inert (mock dashboards contain real buttons). No interactive content inside anchors · use overlay-link pattern.
- Contrast sanity on dark: muted-foreground on #0a0a0b passes; verify anything lighter.
