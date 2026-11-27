import type { IncomingMessage, ServerResponse } from 'node:http';

const DATA_GOV_SG_PSI_URL = 'https://api-open.data.gov.sg/v2/real-time/api/psi';
const DATE_PARAM_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface ServerlessRequest extends IncomingMessage {
  query?: Record<string, unknown>;
}

export interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (body: unknown) => unknown;
}

export type DataGovRegionKey = 'north' | 'south' | 'east' | 'west' | 'central';

export interface DataGovPsiItem {
  date: string;
  updatedTimestamp: string;
  timestamp: string;
  readings: {
    psi_twenty_four_hourly: Record<DataGovRegionKey, number>;
    pm25_twenty_four_hourly: Record<DataGovRegionKey, number>;
    pm10_twenty_four_hourly: Record<DataGovRegionKey, number>;
    so2_twenty_four_hourly: Record<DataGovRegionKey, number>;
    co_eight_hour_max: Record<DataGovRegionKey, number>;
    o3_eight_hour_max: Record<DataGovRegionKey, number>;
    no2_one_hour_max?: Record<DataGovRegionKey, number>;
    pm25_sub_index?: Record<DataGovRegionKey, number>;
    pm10_sub_index?: Record<DataGovRegionKey, number>;
    so2_sub_index?: Record<DataGovRegionKey, number>;
    co_sub_index?: Record<DataGovRegionKey, number>;
    o3_sub_index?: Record<DataGovRegionKey, number>;
  };
}

interface DataGovPsiResponse {
  code: number;
  errorMsg?: string;
  data?: {
    regionMetadata?: Array<{
      name: DataGovRegionKey;
      labelLocation: { latitude: number; longitude: number };
    }>;
    items?: DataGovPsiItem[];
  };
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

function formatSingaporeDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

async function fetchDataGovPsi(dateParam?: string): Promise<DataGovPsiResponse> {
  const url = new URL(DATA_GOV_SG_PSI_URL);
  if (dateParam) {
    url.searchParams.set('date', dateParam);
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Upstream HTTP ${response.status}`);
  }

  const payload = (await response.json()) as DataGovPsiResponse;
  if (payload.code !== 0 || !payload.data?.items) {
    throw new Error(payload.errorMsg || 'Invalid upstream PSI payload');
  }

  return payload;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const requestedDate = getQueryParam(req, 'date');
  if (requestedDate !== undefined) {
    if (!DATE_PARAM_PATTERN.test(requestedDate) || Number.isNaN(Date.parse(requestedDate))) {
      sendJson(res, 400, {
        error: 'Invalid date parameter. Expected YYYY-MM-DD.',
      });
      return;
    }
  }

  try {
    if (requestedDate) {
      const dayPayload = await fetchDataGovPsi(requestedDate);
      const items = [...(dayPayload.data?.items ?? [])].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      if (items.length === 0) {
        sendJson(res, 404, { error: 'No PSI readings found for the specified date.' });
        return;
      }

      res.setHeader(
        'Cache-Control',
        'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
      );
      sendJson(res, 200, {
        source: 'data.gov.sg',
        endpoint: DATA_GOV_SG_PSI_URL,
        fetchedAt: new Date().toISOString(),
        regionMetadata: dayPayload.data?.regionMetadata ?? [],
        latest: items[items.length - 1],
        history: items.slice(-24),
      });
      return;
    }

    const now = new Date();
    const todaySGT = formatSingaporeDate(now);
    const yesterdaySGT = formatSingaporeDate(new Date(now.getTime() - 24 * 60 * 60 * 1000));

    const [latestPayload, todayResult, yesterdayResult] = await Promise.allSettled([
      fetchDataGovPsi(),
      fetchDataGovPsi(todaySGT),
      fetchDataGovPsi(yesterdaySGT),
    ]);

    if (latestPayload.status !== 'fulfilled') {
      sendJson(res, 502, {
        error: 'Unable to retrieve live PSI readings from data.gov.sg.',
      });
      return;
    }

    const itemByTimestamp = new Map<string, DataGovPsiItem>();
    const collect = (payload: DataGovPsiResponse) => {
      for (const item of payload.data?.items ?? []) {
        itemByTimestamp.set(item.timestamp, item);
      }
    };

    if (yesterdayResult.status === 'fulfilled') collect(yesterdayResult.value);
    if (todayResult.status === 'fulfilled') collect(todayResult.value);
    collect(latestPayload.value);

    const history = Array.from(itemByTimestamp.values())
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-24);

    const latest =
      latestPayload.value.data?.items?.[0] ?? history[history.length - 1];

    if (!latest) {
      sendJson(res, 502, {
        error: 'data.gov.sg returned an empty PSI dataset.',
      });
      return;
    }

    res.setHeader(
      'Cache-Control',
      'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
    );
    sendJson(res, 200, {
      source: 'data.gov.sg',
      endpoint: DATA_GOV_SG_PSI_URL,
      fetchedAt: new Date().toISOString(),
      regionMetadata: latestPayload.value.data?.regionMetadata ?? [],
      latest,
      history,
    });
  } catch {
    sendJson(res, 502, {
      error: 'Unable to retrieve live PSI readings from data.gov.sg.',
    });
  }
}
