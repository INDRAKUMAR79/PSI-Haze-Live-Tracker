export type RegionId = 'national' | 'north' | 'south' | 'east' | 'west' | 'central';

export type MonitoringRegionId = Exclude<RegionId, 'national'>;

export type PsiBandKey = 'good' | 'moderate' | 'unhealthy' | 'very_unhealthy' | 'hazardous';

export type HazeScenarioId = 'good' | 'moderate' | 'unhealthy' | 'very_unhealthy' | 'hazardous';

export type DataMode = 'live' | HazeScenarioId;

export interface PollutantReadings {
  psi24h: number;
  pm25_24h: number;
  pm25SubIndex: number;
  pm10_24h: number;
  so2_24h: number;
  co_8h: number;
  o3_8h: number;
  no2_1h: number;
}

export interface RegionalReading {
  id: RegionId;
  name: string;
  towns: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  readings: PollutantReadings;
  delta1h: number;
}

export interface HourlyTrendPoint {
  timestamp: string;
  label: string;
  regions: Record<RegionId, { psi24h: number; pm25_24h: number }>;
}

export interface WindTelemetry {
  directionDeg: number;
  compass: string;
  speedKmh: number;
  monsoonPhase: string;
  visibilityKm: number;
  humidityPct: number;
  temperatureC: number;
}

export interface PsiSnapshot {
  mode: DataMode;
  updatedAt: string;
  sourceLabel: string;
  wind?: WindTelemetry;
  regions: Record<RegionId, RegionalReading>;
  hourlyTrend: HourlyTrendPoint[];
}

export interface PsiBandMeta {
  key: PsiBandKey;
  label: string;
  rangeLabel: string;
  glyph: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
  dotColor: string;
  strokeHex: string;
  fillHex: string;
  summary: string;
  generalPublic: string;
  vulnerableGroups: string;
  chronicConditions: string;
  maskGuidance: string;
}

export const PSI_BANDS: Record<PsiBandKey, PsiBandMeta> = {
  good: {
    key: 'good',
    label: 'Good',
    rangeLabel: '0–50',
    glyph: '●',
    textClass: 'text-emerald-700',
    surfaceClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    dotColor: '#16A34A',
    strokeHex: '#16A34A',
    fillHex: 'rgba(22, 163, 74, 0.14)',
    summary: 'Clean ambient air across Singapore with minimal particulate suspension.',
    generalPublic: 'Normal outdoor activities and vigorous exercise can proceed as usual.',
    vulnerableGroups: 'Normal activities. No special respiratory precautions required.',
    chronicConditions: 'Continue regular medication and routine monitoring.',
    maskGuidance: 'No N95 respirator required for outdoor travel or commuting.',
  },
  moderate: {
    key: 'moderate',
    label: 'Moderate',
    rangeLabel: '51–100',
    glyph: '◆',
    textClass: 'text-sky-700',
    surfaceClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    dotColor: '#0284C7',
    strokeHex: '#0284C7',
    fillHex: 'rgba(2, 132, 199, 0.14)',
    summary: 'Light transboundary particulate haze noticeable along coastal horizons.',
    generalPublic: 'Normal activities. Monitor hourly PM2.5 if planning prolonged outdoor sports.',
    vulnerableGroups: 'Normal activities; reduce strenuous outdoor exertion if irritation occurs.',
    chronicConditions: 'Keep rescue inhalers accessible when outdoors for extended periods.',
    maskGuidance: 'Not generally required; N95 optional for sensitive commuters.',
  },
  unhealthy: {
    key: 'unhealthy',
    label: 'Unhealthy',
    rangeLabel: '101–200',
    glyph: '▲',
    textClass: 'text-amber-700',
    surfaceClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    dotColor: '#D97706',
    strokeHex: '#D97706',
    fillHex: 'rgba(217, 119, 6, 0.16)',
    summary: 'Elevated fine particulate concentration reducing regional visibility.',
    generalPublic: 'Reduce prolonged or strenuous outdoor physical exertion.',
    vulnerableGroups: 'Minimise prolonged or strenuous outdoor physical exertion.',
    chronicConditions: 'Avoid prolonged outdoor exertion; remain indoors with filtered air where possible.',
    maskGuidance: 'Wear a properly fitted N95 mask when outdoor exposure exceeds 30 minutes.',
  },
  very_unhealthy: {
    key: 'very_unhealthy',
    label: 'Very Unhealthy',
    rangeLabel: '201–300',
    glyph: '■',
    textClass: 'text-rose-700',
    surfaceClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    dotColor: '#DC2626',
    strokeHex: '#DC2626',
    fillHex: 'rgba(220, 38, 38, 0.16)',
    summary: 'Dense haze plume across monitoring stations with significant PM2.5 elevation.',
    generalPublic: 'Avoid prolonged or strenuous outdoor physical exertion.',
    vulnerableGroups: 'Minimise outdoor activity; keep windows closed and run HEPA air purifiers.',
    chronicConditions: 'Avoid all outdoor activity; seek medical advice promptly if breathless.',
    maskGuidance: 'Wear an N95 mask whenever stepping outdoors for essential transit.',
  },
  hazardous: {
    key: 'hazardous',
    label: 'Hazardous',
    rangeLabel: '>300',
    glyph: '✖',
    textClass: 'text-red-900',
    surfaceClass: 'bg-red-100',
    borderClass: 'border-red-300',
    dotColor: '#7F1D1D',
    strokeHex: '#7F1D1D',
    fillHex: 'rgba(127, 29, 29, 0.18)',
    summary: 'Severe particulate concentration requiring immediate indoor shelter precautions.',
    generalPublic: 'Minimise all outdoor activity; reschedule outdoor work and events.',
    vulnerableGroups: 'Remain indoors with windows sealed and air filtration active.',
    chronicConditions: 'Remain indoors; contact healthcare provider immediately on respiratory symptoms.',
    maskGuidance: 'Certified N95 respirator strongly advised for any unavoidable outdoor exposure.',
  },
};

export function getPsiBand(psi: number): PsiBandMeta {
  if (psi <= 50) return PSI_BANDS.good;
  if (psi <= 100) return PSI_BANDS.moderate;
  if (psi <= 200) return PSI_BANDS.unhealthy;
  if (psi <= 300) return PSI_BANDS.very_unhealthy;
  return PSI_BANDS.hazardous;
}

export function getPm25BandLabel(pm25: number): { label: string; textClass: string } {
  if (pm25 <= 55) return { label: 'Normal', textClass: 'text-emerald-700' };
  if (pm25 <= 150) return { label: 'Elevated', textClass: 'text-amber-700' };
  if (pm25 <= 250) return { label: 'High', textClass: 'text-rose-700' };
  return { label: 'Very High', textClass: 'text-red-900' };
}
