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
  readNodeJsonBody,
  sanitizeAskPayload,
} from '../shared/askGuard.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const allowRequest = createRateLimiter(12, 60000);
const HSTS_HEADER = 'max-age=31536000; includeSubDomains; preload';

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Strict-Transport-Security', HSTS_HEADER);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(data));
}

/**
 * Vercel Serverless Function: POST /api/ask
 * Reads encrypted `process.env.GEMINI_API_KEY` from Vercel Environment Variables.
 */
export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 403, { error: 'Cross-origin requests not allowed' });
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const expectedOrigin = host ? `https://${host}` : '';
  const allowedOrigins = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    !isSameOriginRequest({
      origin: req.headers.origin,
      secFetchSite: req.headers['sec-fetch-site'],
      referer: req.headers.referer,
      expectedOrigin,
      allowedOrigins,
    })
  ) {
    return sendJson(res, 403, { error: 'Forbidden origin' });
  }

  // Prefer platform-set headers over spoofable leftmost X-Forwarded-For
  const ip =
    String(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || '')
      .split(',')[0]
      .trim() ||
    req.socket?.remoteAddress ||
    'client';
  if (!allowRequest(ip)) {
    return sendJson(res, 429, {
      source: 'rate_limit',
      blocked: true,
      answer: 'Too many requests — wait a minute and ask again.',
    });
  }

  if (!isAllowedJsonContentType(req.headers['content-type'])) {
    return sendJson(res, 415, { error: 'Content-Type must be application/json' });
  }

  let parsed;
  try {
    parsed = await readNodeJsonBody(req, MAX_BODY_BYTES);
  } catch (err) {
    return sendJson(res, err.status || 400, { error: err.message || 'Invalid JSON body' });
  }

  const ctx = sanitizeAskPayload(parsed);
  const verdict = classifyQuestion(ctx.question);
  if (!verdict.allowed) {
    return sendJson(res, 200, {
      source: 'guard',
      blocked: true,
      answer: getGuardRefusal(verdict.reason, ctx.cityName),
    });
  }

  const apiKey = process.env.GEMINI_API_KEY || '';
  const model = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
  if (!apiKey) {
    return sendJson(res, 200, {
      source: 'local',
      blocked: false,
      answer: buildSmartFallbackAnswer(ctx),
    });
  }

  const crisp = await queryGeminiCrisp({ apiKey, model, ctx });
  if (crisp) {
    return sendJson(res, 200, { source: 'gemini', blocked: false, answer: crisp });
  }
  return sendJson(res, 200, {
    source: 'local',
    blocked: false,
    answer: buildSmartFallbackAnswer(ctx),
  });
}
