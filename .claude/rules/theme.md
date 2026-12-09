# Theme rules

- Single palette: `.dark` is always on (html className). .dark block maps shadcn semantic tokens to Ghost brand: --background #0a0a0b, --foreground #f5f5f7, --card #111114.
- Ghost brand tokens in @theme: accent #4f46e5 · success #10b981 · drift #f59e0b · breaking #ef4444 · undocumented #3b82f6 · surface #111114. Tailwind: text-breaking, bg-drift/10 etc.
- Primitive-facing vars (bg-card, text-secondary, shadow-elevated, duration-micro, ease-out) are defined in :root as plain vars + @theme color twins · primitives use them via inline style and Tailwind both.
- NEVER add an unlayered `body { }` rule · unlayered CSS beats @layer base and this exact mistake made all headings invisible in production.
- NEVER write a self-referential token (`--font-sans: var(--font-sans)`) · invalidates at computed-value time, silently falls back to Times.
- Fonts: Inter via --font-inter, JetBrains Mono via --font-jetbrains (next/font in app/layout.tsx).
- Motion: ease [0.16, 1, 0.3, 1], micro 200ms, panel 300ms. motion-safe: prefix on transitions; useReducedMotion for JS-driven animation.
