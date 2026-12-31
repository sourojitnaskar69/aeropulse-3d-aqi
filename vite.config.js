import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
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
} from './shared/askGuard.js';

const allowRequest = createRateLimiter(12, 60000);

function applyHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(k, v);
  }
}

/**
 * Local dev & preview server proxy for POST /api/ask.
 * Reads GEMINI_API_KEY solely on the Node server (never exposed to browser bundles).
 */
function attachAiProxyPlugin({ geminiApiKey, geminiModel }) {
  const apiKey = geminiApiKey || '';
  const model = geminiModel || 'gemini-flash-lite-latest';

  const handler = async (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname !== '/api/ask') return next();

    applyHeaders(res);

    if (req.method === 'OPTIONS') {
      req.resume();
      res.statusCode = 403;
      res.end(JSON.stringify({ error: 'Cross-origin requests not allowed' }));
      return;
    }
    if (req.method !== 'POST') {
      req.resume();
      res.statusCode = 405;
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    const host = String(req.headers.host || '127.0.0.1:5173');
    if (
      !isSameOriginRequest({
        origin: req.headers.origin,
        secFetchSite: req.headers['sec-fetch-site'],
        referer: req.headers.referer,
        expectedOrigin: `http://${host}`,
        allowedOrigins: ['http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:4173', 'http://localhost:4173'],
      })
    ) {
      req.resume();
      res.statusCode = 403;
      res.end(JSON.stringify({ error: 'Forbidden origin' }));
      return;
    }

    const ip = req.socket?.remoteAddress || 'local';
    if (!allowRequest(ip)) {
      req.resume();
      res.statusCode = 429;
      res.end(
        JSON.stringify({
          source: 'rate_limit',
          blocked: true,
          answer: 'Too many requests — wait a minute and ask again.',
        })
      );
      return;
    }

    if (!isAllowedJsonContentType(req.headers['content-type'])) {
      req.resume();
      res.statusCode = 415;
      res.end(JSON.stringify({ error: 'Content-Type must be application/json' }));
      return;
    }

    const bodyTimeout = () => {
      if (!res.writableEnded) {
        res.statusCode = 408;
        res.end(JSON.stringify({ error: 'Request timeout' }));
      }
      req.destroy();
    };
    req.setTimeout(5000, bodyTimeout);

    let body;
    try {
      body = await readNodeJsonBody(req, MAX_BODY_BYTES);
    } catch (err) {
      res.statusCode = err.status || 400;
      res.end(JSON.stringify({ error: err.message || 'Invalid JSON body' }));
      return;
    } finally {
      req.removeListener('timeout', bodyTimeout);
      req.setTimeout(0);
    }

    const ctx = sanitizeAskPayload(body);
    const verdict = classifyQuestion(ctx.question);
    if (!verdict.allowed) {
      res.end(
        JSON.stringify({
          source: 'guard',
          blocked: true,
          answer: getGuardRefusal(verdict.reason, ctx.cityName),
        })
      );
      return;
    }

    if (!apiKey) {
      res.end(
        JSON.stringify({
          source: 'local',
          blocked: false,
          answer: buildSmartFallbackAnswer(ctx),
        })
      );
      return;
    }

    const crisp = await queryGeminiCrisp({ apiKey, model, ctx });
    if (crisp) {
      res.end(JSON.stringify({ source: 'gemini', blocked: false, answer: crisp }));
      return;
    }
    res.end(
      JSON.stringify({
        source: 'local',
        blocked: false,
        answer: buildSmartFallbackAnswer(ctx),
      })
    );
  };

  return {
    name: 'aeropulse-ai-proxy',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

const devHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'geolocation=(self), microphone=(self), camera=(), payment=(), usb=()',
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      ...(command === 'serve'
        ? [attachAiProxyPlugin({ geminiApiKey: env.GEMINI_API_KEY, geminiModel: env.GEMINI_MODEL })]
        : []),
    ],
    server: {
      port: 5173,
      host: '127.0.0.1',
      cors: false,
      headers: devHeaders,
    },
    preview: {
      port: 4173,
      host: '127.0.0.1',
      cors: false,
      headers: devHeaders,
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (/[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react-vendor';
            if (/[\\/]three[\\/]/.test(id)) return 'three-vendor';
            if (/[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/.test(id)) return 'charts-vendor';
            if (/[\\/]lucide-react[\\/]/.test(id)) return 'icons-vendor';
            return undefined;
          },
        },
      },
    },
  };
});
