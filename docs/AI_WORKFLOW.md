# Built With AI — Engineering Workflow & CV Guide

> *"As an AI master, I built this entire project by directing AI end-to-end — acting as the product architect, reviewer, and quality bar while AI wrote, debugged, audited, and refined the code under my constraints."*

This document explains **how** I used AI to ship AeroPulse — not by dumping raw chat transcripts, but by capturing the **reusable prompting patterns, iteration loops, and engineering guardrails** that turned a concept into a tested, security-hardened, multi-device web app.

---

## My Role vs. AI's Role

| Area | Human (Product Owner / Orchestrator) | AI Agents |
| --- | --- | --- |
| **Vision & Taste** | Picked visual references, demanded a real-time Sun-synced 3D Earth, 19 animated moods, local skylines, and zero clutter | Translated visual goals into React, Tailwind, GLSL shaders, SVG silhouettes, and CSS motion |
| **Constraints & Quality Bar** | Set hard priorities: *playfulness + realism first*, *0 wasted tokens on off-topic AI*, *no keys leaked*, *≥80% persona satisfaction* | Proposed architecture options, flagged trade-offs, implemented fixes, and re-verified |
| **Verification** | Spot-checked live UI behavior, caught annoying replies & alignment bugs, rejected unnecessary buttons | Executed unit tests, build checks, security audits, doc checks, and 50-persona UX reviews |
| **Release Ownership** | Chose scope, accepted trade-offs (e.g., keeping `< Scene X/19 >`), managed credentials & GitHub repo | Prepared changelogs, docs, CI workflows, release tags, and clean commits |

---

## Distilled Prompt Patterns (Tips & Tricks)

No verbatim prompts are stored here — only the **short, crisp patterns** that reliably produced higher-quality output:

1. **Lead with reference + explicit goal**
   - *Pattern:* `"Match [visual reference] layout for [section], add [unique twist], keep [priority]. Ask clarifying questions before coding."`
   - *Why it works:* Prevents the AI from guessing stack, aesthetic, or scope before writing a single line.

2. **Name the exact failure, then demand a systemic fix**
   - *Pattern:* `"This reply went off-topic and wasted tokens. Add a server-side pre-filter for 0-token rejection and cap answers to 1–2 crisp sentences."`
   - *Why it works:* Fixing the *boundary* (server guardrails) beats tweaking wording inside a prompt.

3. **Separate creative direction from optimization passes**
   - *Pattern:* `"Remove only provably unused code. Keep every active feature intact. Do not add extra buttons or visual clutter."`
   - *Why it works:* Stops refactors from silently deleting features you care about.

4. **Force multi-angle self-critique via specialized personas**
   - *Pattern:* `"Review as [N] distinct mindsets (creative, gamer, topper, business, mobile, desktop, TV/touch, a11y, global, novice) across keyboard, mouse, touch & gamepad. Require ≥5 concrete lines each + a score; iterate until every group hits ≥80%."`
   - *Why it works:* One generic "review this UI" prompt misses iOS auto-zoom, Smart TV focus traps, Windows flag-emoji bugs, and shader washout.

5. **Treat AI security claims with skepticism — verify empirically**
   - *Pattern:* `"Run a dedicated read-only audit on secrets, headers/CSP, proxy input bounds, XSS/DOM, and CI supply chain. Fix every finding, then run live HTTP + secret-scan tests."`
   - *Why it works:* Catches real issues (homoglyph bypasses, missing `req.resume()`, unpinned Actions, `npm` CVEs) that prose checklists overlook.

6. **Protect secrets from the very first turn**
   - *Pattern:* `"Never commit or echo keys. Use .env server-side only, provide .env.example, and add a CI secret scan."`
   - *Why it works:* Even if a key is accidentally pasted during prototyping, the repository stays clean (and you still rotate that key before public launch).

7. **Insist on honest version history (failures → fixes)**
   - *Pattern:* `"Record every real bug we hit and how we solved it in CHANGELOG.md and GitHub Releases — never invent fake past commits."`
   - *Why it works:* Recruiters and senior engineers value debugging discipline far more than spotless-looking demos.

---

## Multi-Stage AI Workflow Used on AeroPulse

```text
1. Reference & Requirements  → Clarify stack, APIs, visual layout & constraints
2. Vertical Slice Prototype  → Build live Open-Meteo AQI + dual US/IN calculator
3. 3D Visual & Mood Upgrade  → Add NASA elevation GLSL Earth, Sun Sync, 19 scenes & skylines
4. Guardrail Hardening       → Build server-side /api/ask proxy + 0-token off-topic filter
5. Parallel Audit (5 + 5)    → 5 doc-accuracy verifiers + 5 defensive security auditors → fix all
6. Dead-Code Cleanup         → Delete 6 unreferenced legacy files (0 active features removed)
7. 50-Persona UX Loop        → 10 panels × 5 mindsets → apply zero-clutter fixes → re-verify ≥80%
8. Test, Build & Release     → Node unit tests + npm audit + Vite build + live browser QA + v2.0.0 tag
```

---

## Practical Takeaway for Teams / Recruiters
Using AI effectively is **not** passive copy-pasting. On this project, directing AI required:
- Architectural decomposition (separating client state, GLSL shaders, pure math utils, and serverless `/api/ask` proxies)
- Debugging across browsers, WebGL shaders, Tailwind v3 constraints, PowerShell, and Gemini model APIs
- Quantitative verification (unit tests, bundle chunk inspection, HTTP boundary tests, secret scanning, and structured UX scoring)
- Security hygiene (zero client-side secret exposure, origin/MIME enforcement, prompt-injection defense, and Dependabot/SHA-pinned CI)
