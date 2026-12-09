# Voice rules

- NO em-dashes (U+2014) or en-dashes (U+2013) anywhere. Use middle dot · or commas.
- Banned words: leverage, ensure, passionate, seamless, intuitive, robust, holistic. (Exception: "Robust" as the WCAG principle name in lib/types.ts.)
- Tone: observational, first person where natural, show the seams, no exclamation marks, no marketing fluff. Admitting a fumble reads stronger than claiming a clean run.
- Commit messages: conventional prefix, middle dots for clauses, lowercase after colon. Example: `fix(status): render /status from shared snapshot · self-fetch returned 500 on vercel`.
- Locked strings live in CLAUDE.md · check before editing any of them.
- Gate 8 of pre-deploy greps for banned words; reword rather than whitelist (whitelist only third-party fixed vocabulary).
