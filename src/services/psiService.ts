import { createScenarioSnapshot } from '../data/mockPsiScenarios';
import {
  DataMode,
  HourlyTrendPoint,
  MonitoringRegionId,
  PsiSnapshot,
  RegionalReading,
  RegionId,
} from '../types/psi';

interface ApiPsiItem {
  date: string;
  updatedTimestamp: string;
  timestamp: string;
  readings: {
    psi_twenty_four_hourly: Record<MonitoringRegionId, number>;
    pm25_twenty_four_hourly: Record<MonitoringRegionId, number>;
    pm10_twenty_four_hourly: Record<MonitoringRegionId, number>;
    so2_twenty_four_hourly: Record<MonitoringRegionId, number>;
    co_eight_hour_max: Record<MonitoringRegionId, number>;
    o3_eight_hour_max: Record<MonitoringRegionId, number>;
    no2_one_hour_max?: Record<MonitoringRegionId, number>;
    pm25_sub_index?: Record<MonitoringRegionId, number>;
  };
}

interface ApiPsiResponse {
  source: string;
  endpoint: string;
  fetchedAt: string;
  regionMetadata: Array<{
    name: MonitoringRegionId;
    labelLocation: { latitude: number; longitude: number };
  }>;
  latest: ApiPsiItem;
  history: ApiPsiItem[];
}

export interface ApiHealthResponse {
  ok: boolean;
  status: string;
  service: string;
  endpoint?: string;
  upstreamStatus?: number;
  latencyMs?: number;
  timestamp: string;
}

const REGION_DETAILS: Record<
  RegionId,
  { name: string; towns: string; defaultLat: number; defaultLng: number }
> = {
  national: {
    name: 'National',
    towns: 'Islandwide Composite (Peak Regional PSI)',
    defaultLat: 1.3521,
    defaultLng: 103.8198,
  },
  north: {
    name: 'North',
    towns: 'Woodlands, Yishun, Sembawang, Admiralty',
    defaultLat: 1.418,
    defaultLng: 103.82,
  },
  south: {
    name: 'South',
    towns: 'Marina Bay, Bukit Merah, HarbourFront, Sentosa',
    defaultLat: 1.295,
    defaultLng: 103.82,
  },
  east: {
    name: 'East',
    towns: 'Changi, Tampines, Pasir Ris, Bedok',
    defaultLat: 1.357,
    defaultLng: 103.94,
  },
  west: {
    name: 'West',
    towns: 'Jurong West, Tuas, Clementi, Boon Lay',
    defaultLat: 1.357,
    defaultLng: 103.7,
  },
  central: {
    name: 'Central',
    towns: 'Orchard, Bishan, Toa Payoh, Novena',
    defaultLat: 1.357,
    defaultLng: 103.82,
  },
};

const MONITORING_REGIONS: MonitoringRegionId[] = [
  'north',
  'south',
  'east',
  'west',
  'central',
];

function maxOfRegions(map?: Record<MonitoringRegionId, number>): number {
  if (!map) return 0;
  return Math.max(...MONITORING_REGIONS.map((r) => Number(map[r] ?? 0)));
}

function avgOfRegions(
  map: Record<MonitoringRegionId, number> | undefined,
  decimals = 0
): number {
  if (!map) return 0;
  const total = MONITORING_REGIONS.reduce((sum, r) => sum + Number(map[r] ?? 0), 0);
  const avg = total / MONITORING_REGIONS.length;
  return decimals > 0 ? Number(avg.toFixed(decimals)) : Math.round(avg);
}

function formatSgtHour(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Singapore',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function mapApiResponseToSnapshot(payload: ApiPsiResponse): PsiSnapshot {
  const { latest, history, regionMetadata } = payload;
  const prevItem = history.length >= 2 ? history[history.length - 2] : undefined;

  const coordsMap = new Map<MonitoringRegionId, { lat: number; lng: number }>();
  for (const meta of regionMetadata ?? []) {
    if (meta.labelLocation) {
      coordsMap.set(meta.name, {
        lat: meta.labelLocation.latitude,
        lng: meta.labelLocation.longitude,
      });
    }
  }

  const regions = {} as Record<RegionId, RegionalReading>;

  for (const rid of MONITORING_REGIONS) {
    const psi24h = Number(latest.readings.psi_twenty_four_hourly[rid] ?? 0);
    const prevPsi = prevItem
      ? Number(prevItem.readings.psi_twenty_four_hourly[rid] ?? psi24h)
      : psi24h;
    const coords = coordsMap.get(rid);

    regions[rid] = {
      id: rid,
      name: REGION_DETAILS[rid].name,
      towns: REGION_DETAILS[rid].towns,
      coordinates: {
        lat: coords?.lat ?? REGION_DETAILS[rid].defaultLat,
        lng: coords?.lng ?? REGION_DETAILS[rid].defaultLng,
      },
      readings: {
        psi24h,
        pm25_24h: Number(latest.readings.pm25_twenty_four_hourly[rid] ?? 0),
        pm25SubIndex: Number(latest.readings.pm25_sub_index?.[rid] ?? psi24h),
        pm10_24h: Number(latest.readings.pm10_twenty_four_hourly[rid] ?? 0),
        so2_24h: Number(latest.readings.so2_twenty_four_hourly[rid] ?? 0),
        co_8h: Number(latest.readings.co_eight_hour_max[rid] ?? 0),
        o3_8h: Number(latest.readings.o3_eight_hour_max[rid] ?? 0),
        no2_1h: Number(latest.readings.no2_one_hour_max?.[rid] ?? 0),
      },
      delta1h: psi24h - prevPsi,
    };
  }

  const nationalPsi = maxOfRegions(latest.readings.psi_twenty_four_hourly);
  const prevNationalPsi = prevItem
    ? maxOfRegions(prevItem.readings.psi_twenty_four_hourly)
    : nationalPsi;

  regions.national = {
    id: 'national',
    name: REGION_DETAILS.national.name,
    towns: REGION_DETAILS.national.towns,
    coordinates: {
      lat: REGION_DETAILS.national.defaultLat,
      lng: REGION_DETAILS.national.defaultLng,
    },
    readings: {
      psi24h: nationalPsi,
      pm25_24h: avgOfRegions(latest.readings.pm25_twenty_four_hourly),
      pm25SubIndex: maxOfRegions(latest.readings.pm25_sub_index) || nationalPsi,
      pm10_24h: avgOfRegions(latest.readings.pm10_twenty_four_hourly),
      so2_24h: avgOfRegions(latest.readings.so2_twenty_four_hourly),
      co_8h: avgOfRegions(latest.readings.co_eight_hour_max, 2),
      o3_8h: avgOfRegions(latest.readings.o3_eight_hour_max),
      no2_1h: avgOfRegions(latest.readings.no2_one_hour_max),
    },
    delta1h: nationalPsi - prevNationalPsi,
  };

  const hourlyTrend: HourlyTrendPoint[] = history.map((item) => {
    const pointRegions = {} as Record<RegionId, { psi24h: number; pm25_24h: number }>;
    for (const rid of MONITORING_REGIONS) {
      pointRegions[rid] = {
        psi24h: Number(item.readings.psi_twenty_four_hourly[rid] ?? 0),
        pm25_24h: Number(item.readings.pm25_twenty_four_hourly[rid] ?? 0),
      };
    }
    pointRegions.national = {
      psi24h: maxOfRegions(item.readings.psi_twenty_four_hourly),
      pm25_24h: avgOfRegions(item.readings.pm25_twenty_four_hourly),
    };
    return {
      timestamp: item.timestamp,
      label: formatSgtHour(item.timestamp),
      regions: pointRegions,
    };
  });

  return {
    mode: 'live',
    updatedAt: latest.updatedTimestamp || latest.timestamp || payload.fetchedAt,
    sourceLabel: 'Live NEA Feed · data.gov.sg',
    regions,
    hourlyTrend,
  };
}

export async function fetchLivePsiSnapshot(): Promise<PsiSnapshot> {
  const response = await fetch('/api/psi', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    let message = `API returned status ${response.status}`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      // Ignore parse error on non-JSON error body
    }
    throw new Error(message);
  }

  const payload = (await response.json()) as ApiPsiResponse;
  return mapApiResponseToSnapshot(payload);
}

export async function checkApiHealth(probe = false): Promise<ApiHealthResponse> {
  const url = probe ? '/api/health?probe=true' : '/api/health';
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return (await response.json()) as ApiHealthResponse;
}

export async function fetchPsiSnapshot(
  mode: DataMode,
  refreshCount = 0
): Promise<PsiSnapshot> {
  if (mode === 'live') {
    return fetchLivePsiSnapshot();
  }
  await new Promise((resolve) => setTimeout(resolve, 260));
  return createScenarioSnapshot(mode, refreshCount);
}
