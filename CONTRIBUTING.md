# Contributing to AeroPulse

Thank you for helping improve **AeroPulse**!

## Workflow

1. Fork or branch from `main`.
2. Run `npm install` (on Windows PowerShell, use `npm.cmd` for all `npm` commands if script execution is restricted).
3. Copy `.env.example` to `.env` for local AI testing — never commit `.env` or any API keys.
4. Make focused, clean edits matching the existing React + Tailwind + ESM style.
5. Before opening a PR, confirm all checks pass:
   ```bash
   npm test             # Or `npm run test:aqi` for AQI math only
   npm run build
   npm audit --audit-level=moderate
   ```

## Adding a City or Animated Scene
- **Important place & cultural skyline:** add metadata in `src/data/localVibes.js` and an SVG path in `src/components/CulturalSkyline.jsx`.
- **Globe-only city pin:** add coordinates & priority in `src/data/globePlaces.js`.
- **Animated scene:** add a definition in `src/data/animatedScenes.js`, update `selectAnimatedScene()` so it can be auto-selected, and add the matching overlay effect in `src/components/AnimatedSceneOverlay.jsx` (plus any CSS keyframes in `src/index.css`).

## Reporting Bugs
Include your browser, device width, selected AQI standard (`US EPA` / `IN NAQI`), and whether the issue occurred with live Open-Meteo data or offline demo fallback.
