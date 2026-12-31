import {
  MAX_BODY_BYTES,
  SECURITY_HEADERS,
  buildSmartFallbackAnswer,
  classifyQuestion,
  createRateLimiter,
  getGuardRefusal,
  isAllowedJsonContentType,
  isSameOriginRequest,
  queryGeminiCrisp,
  sanitizeAskPayload,
} from '../../shared/askGuard.js';

const allowRequest = createRateLimiter(12, 60000);
const HSTS_HEADER = 'max-age=31536000; includeSubDomains; preload';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Strict-Transport-Security': HSTS_HEADER,
      ...SECURITY_HEADERS,
    },
  });
}

async function readStreamJson(request, maxBytes) {
  const cl = Number(request.headers.get('content-length'));
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { error: 'Request payload too large', status: 413 };
  }
  let bytes = new Uint8Array(0);
  if (request.body) {
    const reader = request.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          return { error: 'Request payload too large', status: 413 };
        }
        chunks.push(value);
      }
    } catch {
      return { error: 'Invalid request body', status: 400 };
    }
    bytes = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.byteLength;
    }
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const parsed = JSON.parse(text || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { error: 'Invalid JSON body', status: 400 };
    }
    return { parsed };
  } catch {
    return { error: 'Invalid JSON body', status: 400 };
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 403,
    headers: { 'Strict-Transport-Security': HSTS_HEADER, ...SECURITY_HEADERS },
  });
}

/**
 * Cloudflare Pages Function: POST /api/ask
 * Reads encrypted `env.GEMINI_API_KEY` from Cloudflare Pages secrets (never exposed to browser).
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  const expectedOrigin = new URL(request.url).origin;
  const allowedOrigins = String(env?.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    !isSameOriginRequest({
      origin: request.headers.get('origin'),
      secFetchSite: request.headers.get('sec-fetch-site'),
      referer: request.headers.get('referer'),
      expectedOrigin,
      allowedOrigins,
    })
  ) {
    return json({ error: 'Forbidden origin' }, 403);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'client';
  if (!allowRequest(ip)) {
    return json(
      { source: 'rate_limit', blocked: true, answer: 'Too many requests — wait a minute and ask again.' },
      429
    );
  }

  if (!isAllowedJsonContentType(request.headers.get('content-type'))) {
    return json({ error: 'Content-Type must be application/json' }, 415);
  }

  const { parsed, error, status } = await readStreamJson(request, MAX_BODY_BYTES);
  if (error) return json({ error }, status);

  const ctx = sanitizeAskPayload(parsed);
  const verdict = classifyQuestion(ctx.question);
  if (!verdict.allowed) {
    return json({
      source: 'guard',
      blocked: true,
      answer: getGuardRefusal(verdict.reason, ctx.cityName),
    });
  }

  const apiKey = env?.GEMINI_API_KEY || '';
  const model = env?.GEMINI_MODEL || 'gemini-flash-lite-latest';
  if (!apiKey) {
    return json({ source: 'local', blocked: false, answer: buildSmartFallbackAnswer(ctx) });
  }

  const crisp = await queryGeminiCrisp({ apiKey, model, ctx });
  if (crisp) {
    return json({ source: 'gemini', blocked: false, answer: crisp });
  }
  return json({ source: 'local', blocked: false, answer: buildSmartFallbackAnswer(ctx) });
}

// Explicitly return 405 JSON for all other HTTP methods (GET/PUT/DELETE/etc.)
export async function onRequest() {
  return json({ error: 'Method not allowed' }, 405);
}
