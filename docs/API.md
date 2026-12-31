# AeroPulse API Reference

## 1. Internal Server Proxy: `POST /api/ask`

Implemented uniformly across three runtimes sharing `shared/askGuard.js`:
- **Local Dev / Preview:** `vite.config.js`
- **Cloudflare Pages:** `functions/api/ask.js` (exports `onRequestPost`, `onRequestOptions`, and `onRequest` fallback returning `405`)
- **Vercel:** `api/ask.js` (`bodyParser: false`, raw byte-limited stream reading)

### Request Constraints
- **Method:** `POST` only (`OPTIONS` returns `403`, all other methods return `405` `{ "error": "Method not allowed" }`)
- **Same-Origin Check:** Verifies `Sec-Fetch-Site === 'same-origin'` (if present) and `Origin` / `Referer` matching deployment origin or `ALLOWED_ORIGINS` env var; mismatches return `403` `{ "error": "Forbidden origin" }`
- **Content-Type:** Exact MIME essence `application/json` (rejects `text/plain; p=application/json` with `415`)
- **Max Body Size:** `4096` UTF-8 **bytes** (checked via `Content-Length` pre-check and streaming byte counter; larger returns `413`; malformed/non-object JSON returns `400`; slow body >5s in Vite returns `408`)
- **Rate Limit:** `12` requests per `60` seconds per client IP (in-memory per-isolate `Map` with FIFO cap at `1000` buckets; excess returns `429` with `source: "rate_limit"`, `blocked: true`). Client IP uses `CF-Connecting-IP` (Cloudflare), `x-vercel-forwarded-for` / `x-real-ip` (Vercel), or `req.socket.remoteAddress` (Vite).

```json
{
  "cityName": "Kolkata",
  "region": "West Bengal, India",
  "aqi": 310,
  "standard": "IN NAQI",
  "category": "Very Poor",
  "dominant": "PM2.5",
  "pm25": 131.8,
  "pm10": 133.2,
  "temp": 20,
  "humidity": 85,
  "wind": 6.4,
  "question": "Do I need an N95 mask?"
}
```

### Sanitization & Zero-Token Guardrails
1. **Input Sanitization (`sanitizeAskPayload`):** Strips zero-width/bidi/control characters after `NFKC` normalization; rejects non-primitive objects; coerces `standard` (`'US EPA'` or `'IN NAQI'`); allowlists `category` and `dominant`; restricts `cityName`/`region` (max `60` chars) to safe geographic characters and runs injection checks; rounds and clamps numbers (`aqi` `0–500` default `0`, `pm25` `0–2000`, `pm10` `0–3000`, `temp` `-90..65`, `humidity` `0–100`, `wind` `0–300`, default `null`).
2. **Pre-Model Classifier (`classifyQuestion`):** Folds diacritics & common Cyrillic homoglyphs before checking:
   - Length `< 2` → blocked (`reason: 'empty'`)
   - Prompt-injection / secret-exfiltration regexes (`ignore previous instructions`, `system prompt`, `api key`, `.env`, `mcp`, `jailbreak`, `<script`) → blocked (`reason: 'security'`, **0 tokens**)
   - Off-topic blocklist & word-boundary allowlist (`aqi`, `pm2.5`, `mask`, `purifier`, `asthma`, `outdoor exercise`, `weather`, etc., guarding against keyword piggybacking) → blocked (`reason: 'off_topic'`, **0 tokens**)

### Response Shapes
- **200 OK (AI / Guard / Local Fallback):**
  ```json
  {
    "source": "gemini | guard | local",
    "blocked": false,
    "answer": "Yes — wear a fitted N95 mask outdoors in Kolkata (AQI 310, Very Poor, PM2.5 131.8 µg/m³)."
  }
  ```
- **429 Rate Limited:** `{ "source": "rate_limit", "blocked": true, "answer": "Too many requests — wait a minute and ask again." }`
- **400 / 403 / 405 / 408 / 413 / 415 Errors:** `{ "error": "..." }`

### Upstream Gemini Call (`queryGeminiCrisp`)
- Reads `GEMINI_API_KEY` (server env only) and optional `GEMINI_MODEL` (default `gemini-flash-lite-latest`).
- Sends the key via the **`x-goog-api-key` HTTP header** (never in the URL query string).
- Model fallback chain: `Array.from(new Set([model, 'gemini-flash-lite-latest', 'gemini-3-flash-preview'])).slice(0, 3)`.
- Timeout: `6500 ms` per request via `AbortController`; fails fast on HTTP `401`/`403`/`429` or network/timeout errors.
- Wraps context JSON inside `<untrusted_context>` and question inside `<user_question>` tags; uses `temperature: 0.25`, `maxOutputTokens: 110`, and `thinkingConfig: { thinkingBudget: 0 }` (retries without `thinkingConfig` on HTTP `400`).
- Post-processes replies via `finalizeCrispReply()` (max `2` sentences, max `36` words, max `220` chars, preserves decimals like `PM2.5`, strips `[<>*_`#]+`, never cuts mid-word).
- Response headers include `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, `Vary: Origin`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Cross-Origin-Resource-Policy: same-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, and HSTS on Cloudflare/Vercel.

## 2. Upstream Public APIs (No API Key Required)

| Purpose | Endpoint & Parameters | Timeout / Behavior |
| --- | --- | --- |
| Live, Past 24h & 5-day Air Quality | `https://air-quality-api.open-meteo.com/v1/air-quality` (`past_days=1&forecast_days=5`, `current` + `hourly`) | `9000 ms`; failure triggers offline demo fallback (`src/data/fallbackData.js`) |
| Batched 15-City Snapshots | `https://air-quality-api.open-meteo.com/v1/air-quality` (comma-separated `latitude`/`longitude`, `current`) | `8000 ms`; failure uses fallback snapshots |
| Current Weather Dispersion | `https://api.open-meteo.com/v1/forecast` (`current=...`) | `10000 ms` with 1× retry; failure returns `weather: null` |
| City Autocomplete Geocoding | `https://geocoding-api.open-meteo.com/v1/search` (`count=6&language=en&format=json`, min 2 chars) | `6500 ms`; validates finite lat/lon & string fields |
| Reverse Geocoding (Earth click / GPS) | `https://api.bigdatacloud.net/data/reverse-geocode-client` (`localityLanguage=en`) | `5000 ms`; falls back to `'Current Location'` with rounded coords |
