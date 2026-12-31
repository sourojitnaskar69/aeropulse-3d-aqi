# AeroPulse Security Architecture

## What Can (and Cannot) Be Encrypted on a Public Website

Transparency matters for real security:
- **Encrypted in transit:** Production traffic uses **HTTPS/TLS** (enforced with `Strict-Transport-Security` and CSP `upgrade-insecure-requests`).
- **Encrypted at rest (Server Secrets):** `GEMINI_API_KEY` is stored solely inside your hosting provider's encrypted **Environment Secrets** (Cloudflare Pages / Vercel) or your local git-ignored `.env` file. It is **never** bundled into client JavaScript, `dist/`, or GitHub.
- **Public browser assets:** HTML, CSS, client-side JavaScript, NASA Earth textures, and mascot images **cannot be made unhackably encrypted** because browsers must download and execute them to render the page. Real web security protects **secrets, API quotas, user input, and response integrity**, not hiding public UI markup.

## Defense-in-Depth Controls Implemented

1. **Zero Client-Side Secrets & Header-Only Key Transport**
   - `vite.config.js` loads `.env` strictly inside Node during `serve`, passing only `GEMINI_API_KEY` and `GEMINI_MODEL` to the server middleware (zero `VITE_` exposure in `src/` or `dist/`).
   - All three proxies (`vite.config.js`, `functions/api/ask.js`, `api/ask.js`) transmit the Gemini key via the **`x-goog-api-key` HTTP header** (never in the URL query string).
   - `build.sourcemap: false` disables production source maps; CI checks `dist/` for `.map` files and key patterns.
   - `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `.dev.vars*`, `.wrangler/`, `.vercel/`, `*.pem`, `*.key`, `*.map`, `node_modules`, and `dist`.
   - GitHub Actions CI (`.github/workflows/ci.yml`) pins actions to immutable commit SHAs with `persist-credentials: false`, scans tracked files (checking exit codes explicitly) for Google/Gemini/GitHub/OpenAI/private-key patterns, and checks `dist/` post-build.

2. **AI Endpoint Abuse, Origin & Prompt-Injection Protection (`shared/askGuard.js`)**
   - Enforces `POST` only (`405` across Vite, Vercel, and Cloudflare `onRequest`), rejects `OPTIONS` (`403`), enforces same-origin validation (`Sec-Fetch-Site`, `Origin`/`Referer`, `ALLOWED_ORIGINS` → `403` against cross-site quota drain), exact `application/json` MIME check (`415`), `4096` **UTF-8 byte** stream cap (`413`), malformed/non-object JSON rejection (`400`), and `5s` request body timeout in Vite (`408`).
   - Sliding-window per-IP rate limiter (`12` req / `60s` → `429`) with hard `1000`-bucket FIFO eviction (prevents memory/CPU exhaustion under spoofed IP spray). Vercel reads `x-vercel-forwarded-for` / `x-real-ip` instead of leftmost `x-forwarded-for`.
   - Server-only guardrail regexes (not imported into the client JS bundle!) perform `NFKC` normalization, zero-width/bidi stripping, Cyrillic/diacritic folding, word-boundary topic matching, piggyback filtering, and injection/secret blocking before spending any Gemini tokens.
   - Context fields (`cityName`, `region`, `category`, `dominant`) are allowlisted/sanitized and wrapped in `<untrusted_context>` JSON delimiters; numeric values are rounded and clamped; Gemini calls use `6500 ms` `AbortController` timeouts, `maxOutputTokens: 110`, and sentence-boundary truncation (`finalizeCrispReply`).

3. **Browser & HTTP Security Headers (`public/_headers`, `vercel.json`, `SECURITY_HEADERS`)**
   - `Content-Security-Policy` (HTML): `default-src 'self'; script-src 'self'; script-src-attr 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://air-quality-api.open-meteo.com https://api.open-meteo.com https://geocoding-api.open-meteo.com https://api.bigdatacloud.net; object-src 'none'; frame-src 'none'; media-src 'none'; worker-src 'none'; child-src 'none'; manifest-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests`.
   - `Content-Security-Policy` (`/api/ask`): `default-src 'none'; frame-ancestors 'none'`.
   - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy: geolocation=(self), microphone=(self), camera=(), payment=(), usb=()`, `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` (production HTTPS hosts), `Cache-Control: no-store` on `/api/ask`, `Vary: Origin`.

4. **Frontend XSS, Storage, WebGL & Supply-Chain Hygiene**
   - Zero `dangerouslySetInnerHTML`, `eval`, or `new Function`; `EarthGlobe` clears its container with `replaceChildren()`.
   - `localStorage` reads use a prototype-safe JSON reviver (`__proto__`/`constructor`/`prototype` stripped) plus strict schema validation; writes catch quota/privacy errors.
   - Clipboard Share strips query/hash fragments (`origin + pathname`).
   - External API payloads (`open-meteo.com`, `bigdatacloud.net`) validate string types and finite coordinate bounds before rendering.
   - External links use `target="_blank" rel="noopener noreferrer"`; Google Fonts stylesheet sets `referrerpolicy="no-referrer"`.
   - WebGL clamps `pow(max(0.0, ...))`, handles `webglcontextlost`, aborts fetches on unmount, and disposes GPU textures/geometries.
   - CI runs `npm audit --audit-level=moderate` (baseline on 2027-01-01 reported `0` vulnerabilities across 220 dependencies). Weekly updates configured via `.github/dependabot.yml`.

## Key Rotation Checklist (Do This Before/After Public Hosting)

If an API key was ever pasted into a chat, screenshot, or email:
1. Open [Google AI Studio → API Keys](https://aistudio.google.com/app/apikey).
2. Delete/revoke the exposed key and create a fresh key.
3. Add API restrictions and billing quota alerts in Google Cloud Console.
4. Store the new key **only** in local `.env` and your host's encrypted Environment Secrets (`GEMINI_API_KEY`).

## Known Limitations

- In-memory rate limiting resets on serverless cold starts and is per-isolate; for high-traffic production deployments, pair `/api/ask` with Cloudflare WAF / Turnstile or Upstash Redis rate limiting.
- `style-src 'unsafe-inline'` remains enabled to support dynamic inline styles used by React/Recharts.
- `git grep` in CI scans tracked `HEAD` files only (not historical commits).

## Reporting a Vulnerability

Please open a private GitHub Security Advisory on the repository rather than posting exploit details in public issues.
