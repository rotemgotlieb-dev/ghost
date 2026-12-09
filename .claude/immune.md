# Immune memory · read at review/pre-commit only

One line per past failure. If your change rhymes with one of these, stop and check.

- Shipped a hero pointing at PNGs that never existed; all tests green. Tests assert existence, not pixels.
- /demo showed the favicon as the product for a day. Nobody screenshotted prod after deploy.
- Unlayered `body` CSS rule beat @layer base · every heading white-on-white in prod only.
- `--font-sans: var(--font-sans)` self-reference · whole site silently rendered in Times.
- /status server component fetched its own API with a localhost fallback · 500 in prod only. Share the function, never self-fetch.
- Vercel framework preset autodetected "Other" · build green, all routes 404.
- Vercel Deployment Protection on by default · public site 404'd behind SSO.
- Git author email mismatch held deploys BLOCKED · dashboard upsold Pro; fix was free git config.
- Single-run Lighthouse scored 0.93 cold vs 100 local · assert 3-run median, don't loosen budgets.
- upload-artifact v4 silently mishandles `!.next/cache` exclusion · e2e job builds inline.
- ViewModeSwitcher shipped as dead code · state wired to nothing for two releases. Wire or don't ship the control.
- vi.fn(arrow) is not constructable · mock browser APIs (IntersectionObserver) with named function expressions.
- Mock panels contain real <button>s · any decorative copy needs aria-hidden + inert or it pollutes tab order.
- 7 workflow build iterations failed where 1 manual pass succeeded (portfolio repo) · visual fine-tuning is manual work.
