import { Wind } from 'lucide-react';
import {
  getPsiBand,
  MonitoringRegionId,
  PsiSnapshot,
  RegionId,
} from '../types/psi';

interface SingaporeMapProps {
  snapshot: PsiSnapshot;
  selectedRegion: RegionId;
  onSelectRegion: (regionId: RegionId) => void;
}

interface StationPosition {
  id: MonitoringRegionId;
  x: number;
  y: number;
  labelOffset: { dx: number; dy: number };
}

const STATION_COORDS: StationPosition[] = [
  { id: 'north', x: 432, y: 122, labelOffset: { dx: 0, dy: -46 } },
  { id: 'west', x: 224, y: 244, labelOffset: { dx: 0, dy: -46 } },
  { id: 'central', x: 438, y: 232, labelOffset: { dx: 0, dy: -46 } },
  { id: 'east', x: 646, y: 226, labelOffset: { dx: 0, dy: -46 } },
  { id: 'south', x: 446, y: 332, labelOffset: { dx: 0, dy: 48 } },
];

export function SingaporeMap({
  snapshot,
  selectedRegion,
  onSelectRegion,
}: SingaporeMapProps) {
  const activeRegion = snapshot.regions[selectedRegion];
  const activeBand = getPsiBand(activeRegion.readings.psi24h);

  // Wind arrow rotation (from direction toward travel direction) when scenario wind data is active
  const travelDeg = snapshot.wind ? (snapshot.wind.directionDeg + 180) % 360 : null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Regional Monitoring Network
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a station marker to inspect local PSI and particulate composition
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
          {snapshot.wind ? (
            <>
              <div className="flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>
                  {snapshot.wind.compass} {snapshot.wind.speedKmh} km/h
                </span>
              </div>
              <span className="text-slate-300" aria-hidden="true">
                |
              </span>
              <span>Vis {snapshot.wind.visibilityKm.toFixed(1)} km</span>
            </>
          ) : (
            <span>{snapshot.sourceLabel}</span>
          )}
          {selectedRegion !== 'national' && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => onSelectRegion('national')}
                className="font-sans font-medium text-sky-700 hover:text-sky-900 hover:underline cursor-pointer whitespace-nowrap"
              >
                Reset to National
              </button>
            </>
          )}
        </div>
      </div>

      <div className="relative bg-slate-50/70">
        <svg
          viewBox="0 0 880 470"
          role="img"
          aria-label="Interactive map of Singapore regional PSI monitoring stations"
          className="w-full h-auto block select-none"
        >
          <defs>
            {/* Radial atmospheric dispersion fields for each monitoring station */}
            {STATION_COORDS.map((st) => {
              const reading = snapshot.regions[st.id];
              const band = getPsiBand(reading.readings.psi24h);
              return (
                <radialGradient key={`grad-${st.id}`} id={`plume-${st.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={band.dotColor} stopOpacity="0.22" />
                  <stop offset="65%" stopColor={band.dotColor} stopOpacity="0.06" />
                  <stop offset="100%" stopColor={band.dotColor} stopOpacity="0" />
                </radialGradient>
              );
            })}

            <pattern id="grid-lines" width="60" height="60" patternUnits="userSpaceOnUse">
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.7"
              />
            </pattern>

            <marker
              id="wind-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#64748B" />
            </marker>
          </defs>

          {/* Sea / Strait backdrop */}
          <rect width="880" height="470" fill="#F1F5F9" />
          <rect width="880" height="470" fill="url(#grid-lines)" opacity="0.65" />

          {/* Graticule coordinate labels */}
          <g className="font-mono text-[10px] fill-slate-400">
            <text x="16" y="64">1.45°N</text>
            <text x="16" y="238">1.35°N</text>
            <text x="16" y="408">1.25°N</text>
            <text x="168" y="454">103.65°E</text>
            <text x="424" y="454">103.82°E</text>
            <text x="688" y="454">104.00°E</text>
          </g>

          {/* Johor Southern Coastline Context (Muted) */}
          <path
            d="M 0,0 L 880,0 L 880,96 C 820,104 758,124 705,118 C 668,113 644,86 602,78 C 556,70 502,72 454,54 C 414,40 374,56 322,74 C 276,90 228,114 184,126 C 142,138 82,116 32,126 L 0,136 Z"
            fill="#E2E8F0"
            opacity="0.55"
          />
          <text
            x="335"
            y="34"
            className="font-sans text-[11px] font-medium fill-slate-400 tracking-wide"
          >
            STRAITS OF JOHOR
          </text>

          {/* Singapore Main Island Coastline */}
          <path
            d="M 108,284 L 106,238 L 122,204 L 166,184 L 210,162 L 266,154 L 306,126 L 352,102 L 404,84 L 464,88 L 516,108 L 552,136 L 608,148 L 672,158 L 732,174 L 774,198 L 776,228 L 748,256 L 686,276 L 616,294 L 556,312 L 502,326 L 478,348 L 434,358 L 386,348 L 348,334 L 298,326 L 238,314 L 178,318 L 136,306 Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Jurong Island */}
          <path
            d="M 176,336 L 222,326 L 266,338 L 284,362 L 248,376 L 194,372 L 168,354 Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Sentosa Island */}
          <path
            d="M 412,374 L 452,368 L 466,384 L 438,392 L 408,386 Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Pulau Ubin */}
          <path
            d="M 624,116 L 674,112 L 694,126 L 676,138 L 626,134 Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Pulau Tekong */}
          <path
            d="M 718,96 L 768,94 L 786,124 L 764,148 L 722,142 L 708,118 Z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Subtle arterial spine (PIE / CTE) for spatial reference */}
          <path
            d="M 152,258 Q 280,248 438,236 T 720,214"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <path
            d="M 432,110 Q 438,210 444,336"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />

          {/* Regional atmospheric dispersion plumes */}
          {STATION_COORDS.map((st) => (
            <circle
              key={`plume-circle-${st.id}`}
              cx={st.x}
              cy={st.y}
              r="110"
              fill={`url(#plume-${st.id})`}
              className="pointer-events-none"
            />
          ))}

          {/* Wind drift vector indicators across Singapore Strait (when wind telemetry present) */}
          {travelDeg !== null && (
            <>
              <g
                transform={`translate(110, 412) rotate(${travelDeg})`}
                opacity="0.7"
                className="pointer-events-none"
              >
                <line
                  x1="-22"
                  y1="0"
                  x2="22"
                  y2="0"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  markerEnd="url(#wind-arrow)"
                />
              </g>
              <g
                transform={`translate(760, 396) rotate(${travelDeg})`}
                opacity="0.7"
                className="pointer-events-none"
              >
                <line
                  x1="-22"
                  y1="0"
                  x2="22"
                  y2="0"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  markerEnd="url(#wind-arrow)"
                />
              </g>
            </>
          )}
          <text
            x="440"
            y="428"
            textAnchor="middle"
            className="font-sans text-[11px] font-medium fill-slate-400 tracking-wide"
          >
            SINGAPORE STRAIT
          </text>

          {/* Interactive Monitoring Station Markers */}
          {STATION_COORDS.map((st) => {
            const region = snapshot.regions[st.id];
            const band = getPsiBand(region.readings.psi24h);
            const isSelected = selectedRegion === st.id;

            return (
              <g
                key={st.id}
                role="button"
                tabIndex={0}
                aria-label={`${region.name} region, 24-hour PSI ${region.readings.psi24h}, ${band.label}`}
                aria-pressed={isSelected}
                onClick={() => onSelectRegion(st.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(st.id);
                  }
                }}
                className="cursor-pointer focus:outline-none group"
              >
                {/* Invisible generous 48px touch/click hit area */}
                <circle cx={st.x} cy={st.y} r="28" fill="transparent" />

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r="23"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                )}

                {/* Station node */}
                <circle
                  cx={st.x}
                  cy={st.y}
                  r="17"
                  fill="#FFFFFF"
                  stroke={band.strokeHex}
                  strokeWidth={isSelected ? '3' : '2.25'}
                  className="transition-transform duration-150 group-hover:scale-105"
                  style={{ transformOrigin: `${st.x}px ${st.y}px` }}
                />

                {/* Tabular PSI reading inside node */}
                <text
                  x={st.x}
                  y={st.y + 4.5}
                  textAnchor="middle"
                  className="font-mono text-[12px] font-semibold fill-slate-900 tabular-nums"
                >
                  {region.readings.psi24h}
                </text>

                {/* Crisp station label plate */}
                <g transform={`translate(${st.x + st.labelOffset.dx}, ${st.y + st.labelOffset.dy})`}>
                  <rect
                    x="-46"
                    y="-12"
                    width="92"
                    height="24"
                    rx="4"
                    fill={isSelected ? '#0F172A' : '#FFFFFF'}
                    stroke={isSelected ? '#0F172A' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    className={`font-sans text-[11px] font-semibold ${
                      isSelected ? 'fill-white' : 'fill-slate-800'
                    }`}
                  >
                    {region.name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Bottom Viewport Corner Inspector Strip */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="font-semibold text-slate-900">
              {activeRegion.name} Region
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500">{activeRegion.towns}</span>
          </div>

          <div className="flex items-center gap-4 font-mono tabular-nums text-slate-600">
            <span>
              Lat {activeRegion.coordinates.lat.toFixed(3)}°N,{' '}
              {activeRegion.coordinates.lng.toFixed(3)}°E
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className={`font-sans font-semibold ${activeBand.textClass}`}>
              {activeBand.glyph} {activeBand.label} ({activeRegion.readings.psi24h} PSI)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
