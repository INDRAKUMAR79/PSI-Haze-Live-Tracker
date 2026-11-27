import { HazeScenarioId, HourlyTrendPoint, PsiSnapshot, RegionId } from '../types/psi';

interface ScenarioSeed {
  id: HazeScenarioId;
  label: string;
  basePsi: Record<RegionId, number>;
  pm25Factor: number;
  deltas: Record<RegionId, number>;
  wind: {
    directionDeg: number;
    compass: string;
    speedKmh: number;
    monsoonPhase: string;
    visibilityKm: number;
    humidityPct: number;
    temperatureC: number;
  };
}

export const SCENARIO_OPTIONS: Array<{ id: HazeScenarioId; label: string; psiRange: string }> = [
  { id: 'good', label: 'Nominal Day', psiRange: '38–47 PSI' },
  { id: 'moderate', label: 'Light Haze', psiRange: '64–84 PSI' },
  { id: 'unhealthy', label: 'Unhealthy Haze', psiRange: '126–164 PSI' },
  { id: 'very_unhealthy', label: 'Severe Haze', psiRange: '212–248 PSI' },
  { id: 'hazardous', label: 'Hazardous Alert', psiRange: '308–344 PSI' },
];

const REGION_METADATA: Record<
  RegionId,
  { name: string; towns: string; lat: number; lng: number }
> = {
  national: {
    name: 'National',
    towns: 'Islandwide Composite',
    lat: 1.3521,
    lng: 103.8198,
  },
  north: {
    name: 'North',
    towns: 'Woodlands, Yishun, Sembawang, Admiralty',
    lat: 1.418,
    lng: 103.82,
  },
  south: {
    name: 'South',
    towns: 'Marina Bay, Bukit Merah, HarbourFront, Sentosa',
    lat: 1.295,
    lng: 103.82,
  },
  east: {
    name: 'East',
    towns: 'Changi, Tampines, Pasir Ris, Bedok',
    lat: 1.357,
    lng: 103.94,
  },
  west: {
    name: 'West',
    towns: 'Jurong West, Tuas, Clementi, Boon Lay',
    lat: 1.357,
    lng: 103.7,
  },
  central: {
    name: 'Central',
    towns: 'Orchard, Bishan, Toa Payoh, Novena',
    lat: 1.357,
    lng: 103.82,
  },
};

const SCENARIO_SEEDS: Record<HazeScenarioId, ScenarioSeed> = {
  good: {
    id: 'good',
    label: 'Nominal Day',
    basePsi: {
      national: 43,
      west: 47,
      south: 44,
      central: 42,
      north: 41,
      east: 38,
    },
    pm25Factor: 0.34,
    deltas: { national: -1, west: 1, south: -2, central: -1, north: 0, east: -2 },
    wind: {
      directionDeg: 45,
      compass: 'NE',
      speedKmh: 16,
      monsoonPhase: 'Northeast Monsoon',
      visibilityKm: 14.0,
      humidityPct: 74,
      temperatureC: 30.4,
    },
  },
  moderate: {
    id: 'moderate',
    label: 'Light Haze',
    basePsi: {
      national: 76,
      west: 84,
      south: 79,
      central: 74,
      north: 71,
      east: 64,
    },
    pm25Factor: 0.48,
    deltas: { national: 3, west: 5, south: 4, central: 2, north: 2, east: 1 },
    wind: {
      directionDeg: 215,
      compass: 'SW',
      speedKmh: 12,
      monsoonPhase: 'Southwest Monsoon',
      visibilityKm: 7.8,
      humidityPct: 68,
      temperatureC: 31.8,
    },
  },
  unhealthy: {
    id: 'unhealthy',
    label: 'Unhealthy Haze',
    basePsi: {
      national: 148,
      west: 164,
      south: 155,
      central: 146,
      north: 138,
      east: 126,
    },
    pm25Factor: 0.64,
    deltas: { national: 8, west: 11, south: 9, central: 7, north: 6, east: 4 },
    wind: {
      directionDeg: 205,
      compass: 'SSW',
      speedKmh: 9,
      monsoonPhase: 'Southwest Monsoon Drift',
      visibilityKm: 3.4,
      humidityPct: 62,
      temperatureC: 32.6,
    },
  },
  very_unhealthy: {
    id: 'very_unhealthy',
    label: 'Severe Haze',
    basePsi: {
      national: 232,
      west: 248,
      south: 239,
      central: 229,
      north: 221,
      east: 212,
    },
    pm25Factor: 0.78,
    deltas: { national: 14, west: 18, south: 15, central: 13, north: 11, east: 9 },
    wind: {
      directionDeg: 195,
      compass: 'SSW',
      speedKmh: 7,
      monsoonPhase: 'Stagnant Southwest Plume',
      visibilityKm: 1.8,
      humidityPct: 58,
      temperatureC: 33.1,
    },
  },
  hazardous: {
    id: 'hazardous',
    label: 'Hazardous Alert',
    basePsi: {
      national: 326,
      west: 344,
      south: 332,
      central: 324,
      north: 318,
      east: 308,
    },
    pm25Factor: 0.92,
    deltas: { national: 21, west: 26, south: 22, central: 19, north: 17, east: 15 },
    wind: {
      directionDeg: 210,
      compass: 'SW',
      speedKmh: 5,
      monsoonPhase: 'Dense Transboundary Plume',
      visibilityKm: 0.9,
      humidityPct: 55,
      temperatureC: 33.5,
    },
  },
};

function buildHourlyTrend(seed: ScenarioSeed, now: Date): HourlyTrendPoint[] {
  const points: HourlyTrendPoint[] = [];
  const regionIds: RegionId[] = ['national', 'north', 'south', 'east', 'west', 'central'];

  for (let i = 23; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hour = t.getHours();
    const label = `${String(hour).padStart(2, '0')}:00`;
    const progress = (23 - i) / 23;

    // Diurnal boundary-layer curve + progressive buildup for elevated scenarios
    const diurnalWave = Math.sin(((hour - 6) / 24) * Math.PI * 2) * 0.08;
    const trendRamp = seed.id === 'good' ? 0.96 + progress * 0.04 : 0.72 + progress * 0.28;

    const regions = {} as Record<RegionId, { psi24h: number; pm25_24h: number }>;

    regionIds.forEach((rid, idx) => {
      const target = seed.basePsi[rid];
      const microVariation = Math.cos((23 - i + idx * 2) * 0.55) * (target * 0.03);
      const psiVal = Math.max(
        18,
        Math.round(target * (trendRamp + diurnalWave) + microVariation)
      );
      const pm25Val = Math.max(
        5,
        Math.round(psiVal * seed.pm25Factor * 0.91 + Math.sin((23 - i + idx) * 0.7) * 3)
      );
      regions[rid] = {
        psi24h: i === 0 ? target : psiVal,
        pm25_24h: i === 0 ? Math.round(target * seed.pm25Factor * 0.91) : pm25Val,
      };
    });

    points.push({
      timestamp: t.toISOString(),
      label,
      regions,
    });
  }

  return points;
}

export function createScenarioSnapshot(
  scenarioId: HazeScenarioId,
  jitterOffset = 0
): PsiSnapshot {
  const seed = SCENARIO_SEEDS[scenarioId];
  const now = new Date();
  const regionIds: RegionId[] = ['national', 'north', 'south', 'east', 'west', 'central'];

  const regions = {} as PsiSnapshot['regions'];

  regionIds.forEach((rid, idx) => {
    const jitter = jitterOffset === 0 ? 0 : ((jitterOffset + idx) % 3) - 1;
    const psi24h = Math.max(15, seed.basePsi[rid] + jitter);
    const pm25_24h = Math.max(5, Math.round(psi24h * seed.pm25Factor * 0.91));
    const pm25SubIndex = Math.max(12, Math.round(psi24h * 0.92));
    const pm10_24h = Math.round(pm25_24h * 1.48 + 8);
    const so2_24h = Math.round(6 + psi24h * 0.06);
    const co_8h = Number((0.35 + psi24h * 0.0045).toFixed(2));
    const o3_8h = Math.round(24 + psi24h * 0.14);
    const no2_1h = Math.round(10 + psi24h * 0.12);

    regions[rid] = {
      id: rid,
      name: REGION_METADATA[rid].name,
      towns: REGION_METADATA[rid].towns,
      coordinates: {
        lat: REGION_METADATA[rid].lat,
        lng: REGION_METADATA[rid].lng,
      },
      readings: {
        psi24h,
        pm25_24h,
        pm25SubIndex,
        pm10_24h,
        so2_24h,
        co_8h,
        o3_8h,
        no2_1h,
      },
      delta1h: seed.deltas[rid],
    };
  });

  return {
    mode: scenarioId,
    updatedAt: now.toISOString(),
    sourceLabel: `Scenario Preview · ${seed.label}`,
    wind: seed.wind,
    regions,
    hourlyTrend: buildHourlyTrend(seed, now),
  };
}
