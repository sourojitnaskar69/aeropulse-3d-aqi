# AeroPulse — 3D Real-Time Air Quality Earth & AQI Intelligence

An interactive, all-device responsive Air Pollution & AQI web platform combining a **photorealistic 3D relief terrain Earth** synced in real time to astronomical sunlight, an **`aqi.in`-inspired live `Air Quality` flash card**, **6 bespoke 3D cartoon mascots + 19 animated situation scenes**, **regional cultural landmark silhouettes**, and a **strictly guarded Gemini AI safety advisor**.

Built with **React 18**, **Vite 6**, **Tailwind CSS 3**, **Three.js (WebGL/GLSL)**, and **Recharts**.

> **Built with AI — Engineering Confession:** *"As an AI master, I built this entire project by directing AI end-to-end — setting the visual vision, strict security & token guardrails, and ≥80% multi-device UX bar while AI wrote, audited, debugged, and refined the code."* See [`docs/AI_WORKFLOW.md`](docs/AI_WORKFLOW.md) for the distilled prompt patterns and tips (without raw prompts) and [`CHANGELOG.md`](CHANGELOG.md) for the honest **failures → fixes** evolution.

---

## Key Features

- **Real-Time 3D Relief Terrain Earth (`src/components/EarthGlobe.jsx`)**
  - High-tessellation (`240 × 120`) WebGL sphere with real **radial vertex displacement** from NASA `earth-bump.png` so the Himalayas, Tibetan Plateau, Andes, Alps, and Rockies rise physically off the globe.
  - **Live Sun Sync Satellite View**: Automatically spins smoothly on load with a real-time astronomical day/night terminator, golden-amber sunrise/sunset twilight scattering, sparkling city lights on the night hemisphere, drifting clouds, Fresnel atmospheric glow, and a 3D solar corona sprite.
  - One-click **`Sun Sync` ↔ `Daylight`** toggle, **`3D Relief` slider**, **Zoom In/Out**, **Country Borders** (`public/data/countries.json`), **Lat/Lon Grid**, **Labels**, **Auto-Spin Play/Pause**, **`India` quick-focus**, and **Locate Me**.
  - **35+ clickable Indian & Global city pins** with live AQI colored dots, zoom-based LOD, horizon/backface culling, and collision-free screen-space projection. Click **any terrain point or city pin** to load live AQI, temperature, pollutants, mascot scene, and local cultural vibe!
- **`Air Quality` Overlapping Middle Flash Card (`src/components/AqiFlashCard.jsx`)**
  - `AQI` | `Weather` folder tabs overlapping the bottom edge of the 3D Earth.
  - Giant AQI readout, `PM2.5` & `PM10`, proportional 6-segment color scale bar (`Good | Satis. | Moderate | Poor | Very Poor | Severe`) with accurate breakpoint ticks & glowing white dot marker, `Locate me`, `Pin`, `Share`, `Refresh`, and frosted Weather sub-card.
- **6 Bespoke 3D Mascots + 19 Animated Situation Scenes (`public/scenes/`, `src/data/animatedScenes.js`)**
  - GPU-composited weather & air-quality animations matching live conditions (sunrise joy, ocean breeze, starry pure night, rain wash, mist, golden haze, ozone peak, rush-hour NO₂, dust storm, smoke embers, winter smog trap, HEPA purifier sanctuary, emergency respirator shield, etc.) plus a playful `< Scene X/19 >` + `Auto` preview switcher.
- **Local Cultural Vibes & Silhouettes (`src/data/localVibes.js`, `src/components/CulturalSkyline.jsx`)**
  - Crisp SVG skylines & vibe tags for **Kolkata**, **New Delhi**, **Mumbai**, **Bengaluru**, **Jaipur**, **Chennai**, **Kochi**, **Hyderabad**, **Tokyo**, **London**, **New York**, **Paris**, **Dubai**, **Sydney**, and **Singapore**.
- **Strictly Guarded "Ask AeroPulse AI" Bar (`src/components/AskAiBar.jsx`, `shared/askGuard.js`)**
  - **Zero-token off-topic & injection filter**: Blocks unrelated queries (e.g., `"what is parabola"`, coding homework, prompt-injection/secret probes) **before** calling Gemini — spending **0 API tokens**.
  - **Crisp, complete replies**: System instruction + `maxOutputTokens: 110` + sentence-boundary post-processing guarantees short 1–2 sentence answers (never cut off mid-word).
  - Runs safely via a **server-side `/api/ask` proxy** (`vite.config.js` locally, `functions/api/ask.js` on Cloudflare Pages, `api/ask.js` on Vercel) with body-size caps, sanitization, and per-IP rate limiting.
- **Important Places Strip & Full Analytics Suite**
  - 15 swipeable city cards with mini animated cartoon scenes and live AQI badges.
  - Dual **US EPA (2024 PM2.5 revision)** & **India CPCB NAQI** toggle, clickable Hourly + 5-Day dot timeline strips, 2-column `TODAY'S POLLUTION MEASUREMENTS` with sparklines & detail modal, Recharts trend charts (`24-Hour`, `5-Day`, `Pollutants` + cleanest outdoor window), health guidance by group, voice search, `°C`/`°F`, Dark/Light theme, and Smart-TV/touch/mobile accessibility.

---

## Documentation

| Guide | What It Covers |
| --- | --- |
| [CHANGELOG.md](CHANGELOG.md) | Honest version-by-version history (`v0.1.0` → `v2.0.0`) showing real failures & fixes |
| [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md) | Built-with-AI confession, CV-ready engineering workflow & crisp prompt patterns (no raw prompts) |
| [docs/UX_TESTING_REPORT.md](docs/UX_TESTING_REPORT.md) | 10-panel / 50-mindset real-human UX audit (Round 1 baseline → fixes → Round 2 verification) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System diagram, file map, dual AQI formulas, GLSL shaders, 3D math algorithms, 19 scenes & state keys |
| [docs/API.md](docs/API.md) | `POST /api/ask` contract, guardrail rules, rate limiting, Gemini fallback order & Open-Meteo endpoints |
| [docs/SECURITY.md](docs/SECURITY.md) | Threat model, secret handling, encryption reality, CSP/headers, prompt-injection defense & key rotation |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Local workflow, code standards, and verification checklist |

---

## Quick Start (Reproduce Locally)

### Prerequisites
- **Node.js 20+** (tested on Node 22; `node --test` is stable in Node 20+)
- Optional: A **Google Gemini API key** for live AI answers in *Ask AeroPulse AI* (without it, the app works fully using Open-Meteo live AQI data + the built-in live-data safety advisor fallback).

### 1. Clone & Install

```bash
git clone https://github.com/sourojitnaskar69/aeropulse-3d-aqi.git
cd aeropulse-3d-aqi
npm install
```

> **Windows PowerShell note:** If execution policy blocks `npm`, use `npm.cmd install`, `npm.cmd run dev`, `npm.cmd test`, `npm.cmd run build`, `npm.cmd run preview`, and `npm.cmd audit --audit-level=moderate`.

### 2. Configure Environment Secrets (Optional for AI)

```bash
cp .env.example .env   # On Windows cmd.exe: copy .env.example .env
```

Edit `.env` (already listed in `.gitignore` — **never commit `.env`**):

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-flash-lite-latest
```

### 3. Run, Test & Build

```bash
npm run dev          # Dev server + /api/ask proxy at http://127.0.0.1:5173
npm run dev -- --host # Optional: expose on local LAN for testing on mobile / Smart TV
npm test             # Run all unit tests (AQI engine, 3D globe math, AI guardrails)
npm run test:aqi     # Run AQI calculation tests only
npm run build        # Production bundle into dist/ (sourcemaps disabled)
npm run preview      # Preview dist/ locally on http://127.0.0.1:4173 with /api/ask proxy
```

---

## Hosting & Deployment

This project ships ready for secure serverless hosting so `GEMINI_API_KEY` stays encrypted on the server and HTTPS/TLS encrypts all traffic in transit:

### Option 1 — Cloudflare Pages (Recommended)
1. Push this repo to GitHub.
2. In Cloudflare Pages, connect the repo (`Build command: npm run build`, `Output directory: dist`).
3. Cloudflare automatically detects `functions/api/ask.js` and `public/_headers` (CSP, HSTS, X-Frame-Options, Permissions-Policy).
4. Add `GEMINI_API_KEY` (encrypted Secret) and `GEMINI_MODEL=gemini-flash-lite-latest` in **Settings → Environment variables**.

### Option 2 — Vercel
1. Import the repo into Vercel (`vercel.json` preconfigures build, output, and all HTTP security headers).
2. Vercel automatically deploys `api/ask.js` as `POST /api/ask`.
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` in **Project Settings → Environment Variables**.

> **Note:** GitHub Pages serves static files only (no `/api/ask` serverless proxy). Because asset paths use root-relative `/textures/...`, `/scenes/...`, and `/data/...`, deploy static builds at a domain root (or set `base` in `vite.config.js` and prefix asset URLs with `import.meta.env.BASE_URL` for a project subpath). On static hosting, *Ask AeroPulse AI* gracefully falls back to a concise live-AQI action line when `/api/ask` is absent.

---

## Project Layout

```text
├── .github/
│   ├── dependabot.yml             # Weekly npm & GitHub Actions security updates
│   └── workflows/ci.yml           # Secret scan, unit tests, npm audit & production build
├── api/ask.js                     # Vercel serverless proxy for POST /api/ask
├── functions/api/ask.js           # Cloudflare Pages Function proxy for POST /api/ask
├── shared/askGuard.js             # Server-only topic filter, sanitizer, origin check, rate limiter & reply capper
├── public/
│   ├── _headers                   # Cloudflare Pages security headers & caching
│   ├── data/countries.json        # World country borders TopoJSON (107 KB)
│   ├── scenes/aqi-*.jpg           # 6 bespoke 3D Pixar-style AQI mascot artworks
│   └── textures/                  # NASA day, night, bump & cloud Earth maps
├── src/
│   ├── App.jsx                    # Main app state, Open-Meteo sync & toast/drawer orchestration
│   ├── components/                # EarthGlobe, AqiFlashCard, AskAiBar, ImportantPlacesStrip, charts...
│   ├── data/                      # pollutants, fallbackData, localVibes, animatedScenes, globePlaces
│   ├── services/airQualityApi.js  # Open-Meteo AQ/Weather/Geocoding + BigDataCloud reverse geocoding
│   └── utils/                     # aqi.js, solar.js, globeMath.js, weather.js, useGamepadNav.js
├── tests/                         # Node native test suites (aqi, globeMath, askGuard)
├── docs/                          # ARCHITECTURE.md, API.md, SECURITY.md
├── index.html                     # Root HTML template with SVG data-URI favicon
├── package.json / package-lock.json
├── tailwind.config.js / postcss.config.js
├── vercel.json                    # Vercel build, /api headers & static caching
├── vite.config.js                 # Local dev/preview proxy reading .env server-side
├── .env.example / .gitignore / LICENSE / CONTRIBUTING.md
```

---

## Data Sources

- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (Copernicus CAMS modeling, no key required)
- [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [BigDataCloud Client Reverse Geocoding](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api)
- [world-atlas (`countries-110m.json`)](https://github.com/topojson/world-atlas)
- Earth textures from [three-globe / NASA Blue Marble](https://github.com/vasturiano/three-globe) & [Three.js](https://threejs.org/)
