# AeroPulse Architecture Guide

This document explains how every subsystem in **AeroPulse** works so any developer opening this repository can understand, verify, and rebuild the exact application.

## 1. High-Level System Diagram

```mermaid
flowchart LR
  User["Browser (TV / Desktop / Tablet / Mobile)"]
  Earth["3D Relief Earth (Three.js + GLSL)"]
  App["src/App.jsx State & Sync"]
  UI["React UI (FlashCard, Charts, AskAiBar)"]
  OM["Open-Meteo APIs (AQ, Weather, Geocoding)"]
  BDC["BigDataCloud Reverse Geocoding"]
  Proxy["Server Proxy: POST /api/ask\n(vite.config.js | Cloudflare | Vercel)"]
  Guard["shared/askGuard.js\n(Origin + MIME + Topic + Sanitizer + Rate Limit)"]
  Gemini["Google Gemini API\n(Encrypted Server Secret via x-goog-api-key)"]

  User --> Earth
  User --> UI
  Earth -->|"onPickLocation(lat, lon)"| App
  App -->|"Globe click & GPS"| BDC
  App --> OM
  UI -->|"POST /api/ask"| Proxy
  Proxy --> Guard
  Guard -->|"Allowed only"| Gemini
  Guard -->|"Blocked / Off-topic (0 tokens)"| UI
```

## 2. Core Modules

| Path | Responsibility |
| --- | --- |
| `src/App.jsx` | Central React state, validated `localStorage` persistence, batched 15-city snapshot loading, geolocation, query-free share action, toast alerts, and layout orchestration |
| `src/components/EarthGlobe.jsx` | Three.js `SphereGeometry(1, 240, 120)` (`57,120` triangles), GLSL relief shaders, TopoJSON borders, lat/lon graticule, clouds, atmosphere, orbiting mini satellite, drag inertia, zoom LOD, and 3D-to-2D label projection |
| `src/components/AqiFlashCard.jsx` | Overlapping `aqi.in`-style card with `AQI` / `Weather` tabs, proportional 6-segment scale bar, cultural skyline, 3D mascot, and 19-scene preview switcher |
| `src/components/AnimatedSceneOverlay.jsx` | Renders 13 GPU-composited particle/atmosphere overlay engines powering the 19 animated scenes |
| `src/components/CulturalSkyline.jsx` | Pure SVG silhouettes for 15 cities + `global` fallback |
| `src/components/AskAiBar.jsx` | Horizontal AI advisor input, quick prompt chips, `AbortController` cancellation, HTTP status handling & auto-clear on city change (server holds all regex guardrails) |
| `src/components/ImportantPlacesStrip.jsx` | Horizontal snap-scrollable carousel of 15 cities with live AQI & mini animated cartoon scenes |
| `src/components/PollutantsGrid.jsx` & `src/components/PollutantModal.jsx` | 2-column pollutant cards with true `% of limit` bars, sparklines & Recharts 24h detail modal |
| `src/components/ForecastDotStrip.jsx` | Clickable 5-day strip that filters the hourly dot/number timeline above (`0–500` or `1–5 Level`) |
| `src/components/ForecastSection.jsx` | Recharts `24-Hour`, `5-Day`, and `Pollutants` comparison charts + cleanest daylight outdoor window calculator |
| `src/components/AdvisoryStrip.jsx`, `src/components/HealthGuidance.jsx`, `src/components/ScaleReference.jsx` | Dynamic precautions, group guidance (`General Public`, `Children`, `Older Adults`, `Asthma & Heart`), and visual breakpoint bar |
| `src/components/TopBar.jsx`, `src/components/VoiceSearchButton.jsx`, `src/components/SettingsDrawer.jsx` | Sticky adaptive header, Web Speech API voice input, and persisted settings drawer |
| `src/services/airQualityApi.js` | Validated Open-Meteo AQ/Weather/Geocoding client (timeout + 1× weather retry) and BigDataCloud reverse geocoding + offline fallback (`src/data/fallbackData.js`) |
| `src/utils/aqi.js`, `src/utils/weather.js`, `src/utils/solar.js`, `src/utils/globeMath.js` | Dual AQI engine, formatting/temperature helpers, Spencer (1971) solar sub-point math, and 3D globe geometry/culling/Haversine algorithms |
| `src/data/globePlaces.js`, `src/data/localVibes.js`, `src/data/animatedScenes.js`, `src/data/pollutants.js` | 39 clickable globe cities (`15` `IMPORTANT_PLACES` + `24` `EXTRA_GLOBE_CITIES`), 14 continent/ocean/mountain labels, 19 scenes, and pollutant metadata/limits |
| `shared/askGuard.js` | Server-side zero-dependency origin/MIME validator, Unicode-normalized topic classifier, prompt-injection blocker, sanitizer, bounded FIFO rate limiter, `x-goog-api-key` Gemini caller & sentence-boundary reply capper |

## 3. Dual AQI Engine (`src/utils/aqi.js`)

All incoming Open-Meteo concentrations are in `µg/m³`. Gas unit conversions at 25 °C / 1 atm:
- `NO₂ (ppb) = µg/m³ / 1.88`
- `SO₂ (ppb) = µg/m³ / 2.62`
- `O₃ (ppb) = µg/m³ / 1.96` (`ppm = µg/m³ / 1960`)
- `CO (ppm) = µg/m³ / 1145` (`mg/m³ = µg/m³ / 1000`)

Piecewise-linear interpolation: `Math.round(iLow + ((c - cLow) / (cHigh - cLow)) * (iHigh - iLow))` (returns `0` at `c === 0`, capped at `500` above max `cHigh`). Overall AQI = `max(subIndices)` (`0..500`); ties break toward the later key in `['pm2_5', 'pm10', 'ozone', 'nitrogen_dioxide', 'sulphur_dioxide', 'carbon_monoxide']`.

- **US EPA (2024 PM2.5 update)**: `PM2.5` (`µg/m³`): `0–9.0` (0–50), `9.0–35.4` (51–100), `35.4–55.4` (101–150), `55.4–125.4` (151–200), `125.4–225.4` (201–300), `225.4–325.4` (301–500). Also implements `PM10`, `O₃`, `NO₂`, `SO₂`, `CO`.
- **India CPCB NAQI**: `PM2.5` (`µg/m³`): `0–30` (0–50), `30–60` (51–100), `60–90` (101–200), `90–120` (201–300), `120–250` (301–400), `250–380` (401–500). Also implements `PM10`, `O₃`, `NO₂`, `SO₂`, `CO`.
- **Progress Bar Limits (`src/data/pollutants.js`)**: Uses 24h regulatory reference thresholds (`usLimit` / `inLimit` / `who24h`), e.g. `PM2.5` `usLimit: 35 µg/m³`, `inLimit: 60 µg/m³`, `who24h: 15 µg/m³`.
- **1–5 Severity Mapping (`getSeverityLevel`)**: maps tier indices `0..5` to `1..5` (merging tiers 5 & 6 into `5`).
- **Exposure Helpers**: WHO 24h PM2.5 ratio = `pm2_5 / 15`; rough Berkeley Earth cigarette equivalence = `pm2_5 / 22` (rounded to 1 decimal place).

## 4. 3D Earth Shaders & Mathematical Algorithms

1. **High-Tessellation Sphere & Scene Meshes (`src/components/EarthGlobe.jsx`)**:
   - Earth mesh: `SphereGeometry(1, 240, 120)` (`57,120` triangles — Three.js omits degenerate pole triangles).
   - Camera: `PerspectiveCamera(40, width / height, 0.1, 100)`, initial `(0, 0.04, 2.82)`, zoom clamped `[1.62, 3.6]` (`Ctrl`/`Shift` + wheel or buttons ±`0.32`).
   - Clouds: `SphereGeometry(1.062, 64, 32)` (procedural 512×256 fallback replaced by `/textures/earth-clouds.png` at `opacity: 0.22`, rotating `+0.00055 rad/frame`).
   - Atmosphere: `SphereGeometry(1.18, 48, 48)`, `AdditiveBlending`, `BackSide`, `pow(max(0.0, 0.66 - dot(vNormalView, vec3(0,0,1))), 3.1)`.
   - Starfield: `1300` points (`r = 18..46`, rotating `+0.0001 rad/frame`); orbiting satellite (`OctahedronGeometry(0.022, 0)` at `x = 1.26`); active beacon pin (`r = 1.045`, pulsing `ring` via `sin(t * 3.8)`).
2. **Radial Vertex Displacement (GLSL Vertex Shader)**:
   `displaced = position + normal * pow(max(h, 0.0), 1.05) * uReliefScale` (`uReliefScale` defaults to `0.068`, UI slider `0`–`0.11`, step `0.005`; uses smooth sphere normal `vNormalWorld`).
3. **Central-Difference Surface Normal Reconstruction (GLSL Fragment Shader)**:
   Samples elevation texels (`hL`, `hR`, `hD`, `hU` with step `vec2(1/1024, 1/512)`), builds tangent basis `T = normalize(cross(vec3(0,1,0), N) + vec3(1e-5,0,0))`, `B = normalize(cross(N, T))`, and perturbs `terrainN = normalize(N - T * (hR - hL) * s - B * (hU - hD) * s)` where `s = uReliefStrength = 18 + reliefAmount * 360`. Ocean mask `isOcean = 1.0 - smoothstep(0.02, 0.09, vElevation)` restricts Blinn-Phong specular glint (`pow(..., 38.0) * 0.38`) strictly to water; hypsometric peaks get a subtle highlight (`smoothstep(0.58, 0.92, vElevation) * 0.22`).
4. **Lighting Modes & Solar Sub-Point (`src/utils/solar.js`)**:
   - **Sun Sync (`uFullDaylight = 0.0`, default):** Uses Spencer (1971) Fourier series from UTC time (refreshed every `30000 ms`) to compute `{ lat, lon }`, transformed by `earthGroup.quaternion`. Renders amber twilight scattering `exp(-pow(dot(N,L) * 5.2, 2.0)) * 0.42`, golden night lights (`nightSample * vec3(2.1, 1.55, 0.95)`), `nightAmbient = 0.17`, and a solar corona sprite at `sunLocalVec * 4.8`.
   - **Full Daylight (`uFullDaylight = 1.0`):** Fixed raking light `normalize(vec3(0.55, 0.36, 0.75))`, hides solar sprite, forces `dayFactor = 1.0`.
   - Spherical mapping (`latLonToVector3` / `vector3ToLatLon`): `phi = lat`, `theta = lon + 180°`, `x = -R cos(phi) cos(theta)`, `y = R sin(phi)`, `z = R cos(phi) sin(theta)`.
5. **Shortest-Angle Geodesic Fly-To & Kinematics (`shortestAngleDelta`)**:
   Uses `atan2(sin(to - from), cos(to - from))`, lerp `0.06/frame`, zoom damping `0.08/frame`, drag inertia decay `0.93/frame`, auto-spin `0.0018 rad/frame` + gentle axial bob (`0.24 + sin(t * 0.14) * 0.08`), pausing `4500 ms` after fly-to and `5000 ms` after drag.
6. **Backface Hemisphere Culling + Greedy AABB Label Collision Culling (`cullOverlappingLabels`)**:
   Projects labels every `> 50 ms` (~20 fps) at `r = 1.045` (cities) / `1.05` (others), drops `dot(normalWorld, toCam) < 0.2` and `sy > h * 0.84`, hides minor regional cities (`priority < 60`) when `zoomDist > 2.55`, sorts in `O(n log n)` (actual priorities: active `100` > `INDIA` `84` > top 4 metros `80` > `▲ Himalayas` `77` > other featured/Beijing `72` > global metros `60–68` > continents `58–62` > regional cities `48–58` > other mountains/oceans `42–46`), and scans placed boxes linearly (`O(n·k)`, worst-case `O(n²)`) with `padding = 5` and `16 px` screen-edge margin.
7. **Haversine Great-Circle Distance (`haversineKm`, `findNearestPlace`)**:
   Returns integer-rounded km (`Math.round(bestDist)`, `R = 6371 km`) from the hovered globe point to the nearest of the `39` cities in `GLOBE_CITIES`.
8. **Zero-Dependency TopoJSON Decoder (`decodeTopoJsonBorders`)**:
   Decodes quantized delta-encoded `topology.arcs` into `[lon, lat]` coordinate arrays; `buildBorderLinesFromTopology` in `EarthGlobe.jsx` skips antimeridian wrap segments (`|lon2 - lon1| > 90`) and draws `THREE.LineSegments` at `r = 1.032` (`graticule` at `r = 1.045`, `30°` grid, `4°` step).

## 5. Browser Persistence (`localStorage` Keys)

All reads use a prototype-safe JSON reviver (`__proto__`/`constructor`/`prototype` stripped) plus schema validation; all writes are wrapped in `try/catch`.

| Key | Values | Default |
| --- | --- | --- |
| `aeropulse_standard` | `'us' \| 'in'` | `'in'` |
| `aeropulse_theme_v2` | `boolean` | `true` (Dark) |
| `aeropulse_display_mode` | `'score' \| 'level'` | `'score'` |
| `aeropulse_temp_unit` | `'c' \| 'f'` | `'c'` |
| `aeropulse_pinned_ids` | `string[]` | `['kolkata-in','delhi-in','mumbai-in','london-gb','tokyo-jp']` |
| `aeropulse_last_city` | Validated City JSON object | `IMPORTANT_PLACES[0]` (Kolkata) |
