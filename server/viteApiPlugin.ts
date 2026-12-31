import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin, type ViteDevServer } from 'vite';

// Hanya aktif saat `vite dev`: di produksi endpoint yang sama dilayani Vercel Functions di /api.
const API_ROUTES: Record<string, string> = {
  '/api/payments': '/api/payments/index.ts',
  '/api/payments/status': '/api/payments/status.ts',
  '/api/webhooks/stripe': '/api/webhooks/stripe.ts',
};

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] as const;
const MAX_DEV_BODY_BYTES = 2_000_000;

export function apiDevPlugin(): Plugin {
  return {
    name: 'suapan-api-dev-middleware',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || server.config.root, '');
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value;
        }
      }

      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url || '/', 'http://localhost').pathname;
        const modulePath = API_ROUTES[pathname];
        if (!modulePath) {
          next();
          return;
        }
        void handleApiRequest(server, modulePath, req, res);
      });
    },
  };
}

async function handleApiRequest(
  server: ViteDevServer,
  modulePath: string,
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const method = (req.method || 'GET').toUpperCase();
    const host = req.headers.host || 'localhost:3000';
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(key, value);
      else if (Array.isArray(value)) headers.set(key, value.join(', '));
    }

    let body: string | undefined;
    if (method !== 'GET' && method !== 'HEAD') {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buf.length;
        if (size > MAX_DEV_BODY_BYTES) {
          res.statusCode = 413;
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Permintaan terlalu besar.' }));
          return;
        }
        chunks.push(buf);
      }
      body = Buffer.concat(chunks).toString('utf8');
    }

    const request = new Request(new URL(req.url || '/', `http://${host}`), { method, headers, body });
    const mod = (await server.ssrLoadModule(modulePath)) as Record<string, unknown>;
    const handler = mod[method];

    if (typeof handler !== 'function') {
      const allowed = HTTP_METHODS.filter((m) => typeof mod[m] === 'function');
      res.statusCode = allowed.length ? 405 : 404;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      if (allowed.length) res.setHeader('allow', allowed.join(', '));
      res.end(
        JSON.stringify({
          ok: false,
          error: allowed.length ? 'Metode tidak didukung.' : 'Endpoint tidak ditemukan.',
        })
      );
      return;
    }

    const response = (await (handler as (request: Request) => Promise<Response>)(request)) as Response;
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') return;
      res.setHeader(key, value);
    });
    const payload = Buffer.from(await response.arrayBuffer());
    res.setHeader('content-length', String(payload.length));
    res.end(payload);
  } catch (error) {
    console.error('[api-dev] permintaan gagal', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify({ ok: false, code: 'INTERNAL_ERROR', error: 'Terjadi kesalahan pada server.' }));
  }
}
