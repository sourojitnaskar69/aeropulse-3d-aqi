# Changelog — From Failures to Fixes

AeroPulse evolved iteratively from a basic AQI dashboard into a hardened, 3D real-time planetary air-quality platform. Every milestone below records **what went wrong first** and **how it was fixed** — keeping version control honest and CV-readable.

> **Git history note:** Early iterations (`v0.1.0`–`v0.3.0`) were built locally prior to initializing the public GitHub repository; **`v1.0.0`** (commit `b1597ce`) is the first tagged public release, and **`v2.0.0`** captures the dead-code cleanup, 50-persona UX pass, and performance/accessibility upgrade.

---

## `v2.0.0` — 50-Persona UX, Device & Performance Optimization

### What Went Wrong in `v1.0.0`
- **Large monolithic JS bundle:** Three.js, Recharts, React, and Lucide icons shipped inside a single chunk, hurting mobile first-paint speed.
- **Tiny touch/TV targets & missing input modes:** Several globe toolbar buttons (`28×28px`) were too small on phones/tablets; no gamepad navigation existed for Smart TV / living-room controllers; `TopBar` search lacked `combobox` semantics and arrow-key selection; `PollutantModal` & `SettingsDrawer` lacked Tab focus trapping and focus restoration.
- **Mobile viewport & font-zoom friction:** `min-height: 100vh` jumped when mobile URL bars collapsed; `text-sm` inputs triggered unwanted iOS Safari auto-zoom; `ForecastDotStrip` wrapped an orphan 5th day on narrow foldable screens.
- **Shader & GPU waste:** Globe kept rendering off-screen and in background tabs, used a fixed `240×120` mesh even on `saveData`/low-memory devices, and lacked ACES-like filmic tone mapping (bright deserts/snow peaks could wash out in Daylight mode).
- **Leftover dead code & dev-facing copy:** Six unused legacy components from `v0.1–v0.2` (`AqiGauge`, `HeroSection`, `HomeSearchView`, `PinnedCitiesBar`, `StatusVisuals`, `WireframeGlobe`) and unused exports remained in `src/`, and *Ask AeroPulse AI* displayed internal labels (`0 tokens wasted`, `Gemini AI proxy`).
- **Live QA catch — `Map` icon shadowing crash & empty `react-vendor` chunk:** Adding `new Map()` for pinch-to-zoom inside `EarthGlobe.jsx` collided with `import { Map } from 'lucide-react'`, crashing initial render (`TypeError: Map is not a constructor`); Rollup's object `manualChunks` also pulled `react` into `charts-vendor`.
- **Minor visual & data-transparency gaps:** Saudi Arabia (`SA`) shared UAE/Dubai vibes; country flag emoji codes degraded to text letters on Windows; Burj Khalifa lacked stepped setbacks; Mt. Fuji overlapped Tokyo's pagoda; `ScaleReference` omitted exact PM2.5 µg/m³ breakpoint ranges; `MiniSparkline` was hidden from screen readers; `loadCity` lacked a race-condition sequence guard; `Share` dropped the active city query param.

### How It Was Fixed
- **Dead-code removal (zero features removed):** Deleted all 6 unreferenced legacy components and unused `DEFAULT_CITIES`/`DEFAULT_PINNED_IDS` exports while preserving the 3D Earth, `Sun Sync`, `< Scene X/19 >` switcher, 3D mascots, skylines, Ask AI, and all analytics.
- **Live QA & chunking fixes:** Aliased `Map as MapIcon` in `EarthGlobe.jsx` so `globalThis.Map` is never shadowed (verified live across desktop + mobile with zero console errors), and switched `vite.config.js` `manualChunks` to a function matcher so `react-vendor`, `three-vendor`, `charts-vendor`, and `icons-vendor` split cleanly with no empty chunk.
- **Bundle & runtime performance:** Added Vite `manualChunks` (`react-vendor`, `three-vendor`, `charts-vendor`, `icons-vendor`); adaptive `128×64` vs `240×120` Earth tessellation; skipped heavy textures on `saveData`; paused `requestAnimationFrame` via `visibilitychange` + `IntersectionObserver`; switched physics to frame-rate-independent delta-time (`dt`); capped label projection to ~30 fps; replaced `background-attachment: fixed` and `100vh` with `100dvh` + `viewport-fit=cover` + safe-area insets.
- **3D visual & math polish:** Applied filmic tone mapping + deeper night oceans + Fresnel `pow(max(0.0, ...))` guard; lifted borders/graticule/pins dynamically with `reliefAmount`; fixed Spencer (1971) `dayOfYear` integer math in `solar.js`.
- **All-device & multi-input UX (zero extra clutter):** Added silent `useGamepadNav` hook (activates only when a controller connects); keyboard orbit (`Arrow`/`WASD`/`+`/`-`/`Space`), two-finger pinch-to-zoom, horizontal trackpad pan, and `10px` tap tolerance on the 3D Earth; bumped toolbar buttons to `36×36px` (`h-9 w-9`); added `combobox` + arrow-key nav to `TopBar` and `tablist` arrow-key switching to `TopBar` & `AqiFlashCard`; added Tab focus trap + restore to `PollutantModal` & `SettingsDrawer`; added `text-base sm:text-sm` to prevent iOS zoom; made `ForecastDotStrip` horizontally scrollable on narrow cover screens.
- **Accessibility & global craft:** Extended `prefers-reduced-motion` across CSS animations & Earth auto-spin; added `"Now"` pill on `ScaleReference`, PM2.5 breakpoint ranges, and piecewise-linear/25 °C formula note; added `role="progressbar"` on pollutant bars and `role="img"` trend summaries on sparklines; replaced raw flag emojis on cards with crisp cross-platform country badges; separated `SA` vs `AE` vibes; refined `CulturalSkyline` silhouettes for Dubai, New York, and Tokyo; added `?city=<id>` deep-link sharing and race-guarded city loading; added `"Clear saved location"` privacy control inside `SettingsDrawer`.
- **Consumer-friendly copy:** Replaced developer jargon inside `AskAiBar` and footer with calm user-facing labels.
- **Verified by 10 UX persona panels (50 distinct human mindsets):** Re-audited from **5.95/10 (59.5%)** baseline in Round 1 to ≥80% target (see [`docs/UX_TESTING_REPORT.md`](docs/UX_TESTING_REPORT.md)).

---

## `v1.0.0` — First Public GitHub Release (`b1597ce`)

### Failures Encountered & Fixes
- **`@types/react-dom` install failure (`ETARGET`)** → Removed unused TypeScript `@types/*` packages (pure JS/JSX project).
- **Tailwind v3 opacity utilities (`/8`, `/12`, `/14`, `/22`) silently dropped** → Normalized to standard v3 opacity scale (`/10`, `/15`, `/20`, `w-[88px]`).
- **Intermittent weather fetch showing `—` for London** → Added automatic 1× retry with 10s timeout in `airQualityApi.js`.
- **TopBar wrapped awkwardly at `727px` tablet width** → Tuned `sm:min-w-[160px]` and `sm:flex-nowrap`.
- **`earth-clouds.png` 404 from CDN** → Switched to verified Three.js cloud texture + procedural canvas fallback.
- **Gemini `2.5-flash` HTTP 404 on active key** → Probed available models and defaulted to `gemini-flash-lite-latest` with ordered fallback (`gemini-3-flash-preview`, `gemini-3.1-flash-lite-preview`).
- **3D globe city labels lined up horizontally at `y=60`** → Added missing `absolute` CSS positioning on projected label `<button>` elements.
- **`AqiFlashCard` white scale dot misaligned & `"Satisfactory"` truncated** → Matched segment widths proportionally to 0–500 ranges, placed exact ticks (`0/50/100/200/300/400/500` for IN), and shortened label to `Satis.`.
- **Off-topic AI token waste (`"what is parabola"` answered with prose)** → Built `shared/askGuard.js` with pre-API off-topic & prompt-injection blocking (`0 tokens`), Unicode/Cyrillic homoglyph folding, piggyback blocking, `maxOutputTokens: 110`, and sentence-boundary reply capping.
- **CI `git grep -nE` PCRE lookahead failure & `finalizeCrispReply('...')` edge case** → Switched to `git grep -nP` with explicit exit-code handling and added `/[A-Za-z0-9]/` validity check.
- **Dev proxy `req.setTimeout(5000)` killing keep-alive Gemini replies** → Drained bodies on early rejections (`req.resume()`) and cleared timeout in `finally`.
- **10-agent documentation & defensive security audit findings** → Moved API key to `x-goog-api-key` header, enforced `Origin`/`Sec-Fetch-Site` + exact `application/json` MIME, added UTF-8 byte-limited stream readers, `AbortController` timeouts, FIFO bucket-capped rate limiter, prototype-safe `localStorage` validation, query-free Share URLs, `webglcontextlost` recovery, full WebGL resource disposal, SHA-pinned GitHub Actions, and upgraded `vite` to `^6.4.6` (`0` npm audit vulnerabilities).

---

## `v0.3.0` — 3D Relief Earth, `aqi.in` Flash Card & AI Advisor (Pre-Git Milestone)
- Replaced flat wireframe concept with a real NASA elevation-displaced 3D sphere, real-time Sun terminator, 39 clickable city pins, and `countries.json` borders.
- Built the overlapping `Air Quality` card (`AQI` / `Weather` tabs), 6 bespoke 3D Pixar-style mascots, 19 animated CSS/SVG scenes with `< Scene X/19 >` switcher, 15 cultural city skylines, and the horizontal *Ask AeroPulse AI* bar.

## `v0.2.0` — Dual-Standard Dashboard Fusion (Pre-Git Milestone)
- Added voice search, Settings drawer (`US EPA` / `IN NAQI`, `0–500` / `1–5` levels, `°C`/`°F`, Dark/Light), 2-column pollutant cards with sparklines & modal charts, and 24-hour / 5-day Recharts visualizations.

## `v0.1.0` — Initial Prototype (Pre-Git Milestone)
- Basic Open-Meteo AQI fetcher, category color badges, and city search with offline demo fallback.
