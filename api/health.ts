import type { IncomingMessage, ServerResponse } from 'node:http';

const UPSTREAM_PSI_URL = 'https://api-open.data.gov.sg/v2/real-time/api/psi';

export interface ServerlessRequest extends IncomingMessage {
  query?: Record<string, unknown>;
}

export interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (body: unknown) => unknown;
}

function sendJson(res: ServerlessResponse, statusCode: number, body: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const response = res.status(statusCode);
    if (typeof response.json === 'function') {
      response.json(body);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function getQueryParam(req: ServerlessRequest, key: string): string | undefined {
  if (req.query && key in req.query) {
    const val = req.query[key];
    if (typeof val === 'string') return val;
    if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
    return undefined;
  }
  if (req.url) {
    const parsed = new URL(req.url, 'http://localhost');
    return parsed.searchParams.get(key) ?? undefined;
  }
  return undefined;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');

  if (method === 'HEAD') {
    res.statusCode = 200;
    res.end();
    return;
  }

  const probeUpstream = getQueryParam(req, 'probe') === 'true';

  if (!probeUpstream) {
    sendJson(res, 200, {
      ok: true,
      status: 'healthy',
      service: 'sg-hazewatch-api',
      endpoint: UPSTREAM_PSI_URL,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const startedAt = Date.now();
  try {
    const upstreamRes = await fetch(UPSTREAM_PSI_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    const latencyMs = Date.now() - startedAt;

    if (!upstreamRes.ok) {
      sendJson(res, 502, {
        ok: false,
        status: 'degraded',
        service: 'sg-hazewatch-api',
        upstreamStatus: upstreamRes.status,
        latencyMs,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      status: 'healthy',
      service: 'sg-hazewatch-api',
      upstreamStatus: upstreamRes.status,
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch {
    sendJson(res, 502, {
      ok: false,
      status: 'unreachable',
      service: 'sg-hazewatch-api',
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  }
}
