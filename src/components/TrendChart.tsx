import { useState } from 'react';
import { getPsiBand, PsiSnapshot, RegionId } from '../types/psi';

interface TrendChartProps {
  snapshot: PsiSnapshot;
  selectedRegion: RegionId;
}

type MetricKey = 'psi24h' | 'pm25_24h';
type SeriesMode = 'focused' | 'all';

const REGION_SERIES_COLORS: Record<RegionId, string> = {
  national: '#0F172A',
  north: '#0284C7',
  south: '#D97706',
  east: '#16A34A',
  west: '#DC2626',
  central: '#6366F1',
};

export function TrendChart({ snapshot, selectedRegion }: TrendChartProps) {
  const [metric, setMetric] = useState<MetricKey>('psi24h');
  const [seriesMode, setSeriesMode] = useState<SeriesMode>('focused');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const data = snapshot.hourlyTrend;
  const width = 760;
  const height = 280;
  const pad = { top: 20, right: 48, bottom: 34, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const visibleRegions: RegionId[] =
    seriesMode === 'all'
      ? ['north', 'south', 'east', 'west', 'central']
      : selectedRegion === 'national'
      ? ['national', 'west', 'east']
      : [selectedRegion, 'national'];

  // Compute y-axis bounds dynamically while respecting NEA thresholds
  let maxDataVal = 60;
  data.forEach((pt) => {
    visibleRegions.forEach((rid) => {
      const val = pt.regions[rid][metric];
      if (val > maxDataVal) maxDataVal = val;
    });
  });

  const yMax =
    metric === 'psi24h'
      ? Math.max(100, Math.ceil((maxDataVal + 20) / 50) * 50)
      : Math.max(60, Math.ceil((maxDataVal + 15) / 25) * 25);

  const xScale = (idx: number) =>
    pad.left + (idx / Math.max(1, data.length - 1)) * plotW;

  const yScale = (val: number) =>
    pad.top + plotH - (Math.min(val, yMax) / yMax) * plotH;

  const yTicks =
    metric === 'psi24h'
      ? [0, 50, 100, 200, 300, 400].filter((t) => t <= yMax)
      : [0, 25, 55, 100, 150, 250, 350].filter((t) => t <= yMax);

  const thresholds =
    metric === 'psi24h'
      ? [
          { value: 50, label: 'Good (50)', color: '#16A34A' },
          { value: 100, label: 'Mod (100)', color: '#0284C7' },
          { value: 200, label: 'Unhealthy (200)', color: '#D97706' },
          { value: 300, label: 'Hazardous (300)', color: '#DC2626' },
        ].filter((th) => th.value <= yMax)
      : [
          { value: 55, label: 'Elevated (55)', color: '#D97706' },
          { value: 150, label: 'High (150)', color: '#DC2626' },
        ].filter((th) => th.value <= yMax);

  const hoveredPoint = hoverIndex !== null ? data[hoverIndex] : null;
  const activeRegionMeta = snapshot.regions[selectedRegion];

  return (
    <section
      id="trends"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            24-Hour Atmospheric Trend
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hourly {metric === 'psi24h' ? '24-hr PSI' : '24-hr PM2.5 (µg/m³)'} progression for{' '}
            <span className="font-medium text-slate-700">{activeRegionMeta.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Chart metric selector"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setMetric('psi24h')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                metric === 'psi24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24-hr PSI
            </button>
            <button
              type="button"
              onClick={() => setMetric('pm25_24h')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                metric === 'pm25_24h'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24-hr PM2.5
            </button>
          </div>

          <div
            role="group"
            aria-label="Chart series mode"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setSeriesMode('focused')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                seriesMode === 'focused'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Focused
            </button>
            <button
              type="button"
              onClick={() => setSeriesMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                seriesMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 5 Regions
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 pb-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {visibleRegions.map((rid) => {
            const isPrimary = rid === selectedRegion;
            return (
              <div key={rid} className="flex items-center gap-1.5 text-slate-700">
                <span
                  className="inline-block w-3 h-0.5 rounded-full"
                  style={{
                    backgroundColor: REGION_SERIES_COLORS[rid],
                    height: isPrimary ? '3px' : '2px',
                  }}
                />
                <span className={isPrimary ? 'font-semibold text-slate-900' : 'text-slate-500'}>
                  {snapshot.regions[rid].name}
                </span>
              </div>
            );
          })}
        </div>

        <div className="font-mono tabular-nums text-slate-500">
          {hoveredPoint ? (
            <span>
              {hoveredPoint.label} · {snapshot.regions[selectedRegion].name}:{' '}
              <strong className="text-slate-900">
                {hoveredPoint.regions[selectedRegion][metric]}
              </strong>{' '}
              {metric === 'psi24h' ? 'PSI' : 'µg/m³'}
            </span>
          ) : (
            <span>Hover chart to inspect hourly readings</span>
          )}
        </div>
      </div>

      {/* Interactive SVG Plot */}
      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block cursor-crosshair select-none"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {/* Horizontal grid & Y-axis ticks */}
          {yTicks.map((tick) => {
            const y = yScale(tick);
            return (
              <g key={`tick-${tick}`}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="font-mono text-[10px] fill-slate-400 tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* NEA Band Threshold Lines */}
          {thresholds.map((th) => {
            const y = yScale(th.value);
            return (
              <g key={`th-${th.value}`}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke={th.color}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={width - pad.right + 6}
                  y={y + 3}
                  className="font-mono text-[9px] fill-slate-500"
                >
                  {th.value}
                </text>
              </g>
            );
          })}

          {/* X-axis hourly labels (every 4 hours) */}
          {data.map((pt, idx) => {
            if (idx % 4 !== 0 && idx !== data.length - 1) return null;
            const x = xScale(idx);
            return (
              <text
                key={`x-${pt.label}-${idx}`}
                x={x}
                y={height - 10}
                textAnchor="middle"
                className="font-mono text-[10px] fill-slate-400 tabular-nums"
              >
                {pt.label}
              </text>
            );
          })}

          {/* Series Polylines */}
          {visibleRegions.map((rid) => {
            const isPrimary = rid === selectedRegion || (seriesMode === 'focused' && rid === 'national' && selectedRegion === 'national');
            const color = REGION_SERIES_COLORS[rid];
            const pointsAttr = data
              .map((pt, idx) => `${xScale(idx)},${yScale(pt.regions[rid][metric])}`)
              .join(' ');

            return (
              <polyline
                key={`line-${rid}`}
                fill="none"
                stroke={color}
                strokeWidth={isPrimary ? '2.5' : '1.5'}
                strokeOpacity={isPrimary ? '1' : '0.65'}
                strokeDasharray={rid === 'national' && selectedRegion !== 'national' ? '4 3' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={pointsAttr}
              />
            );
          })}

          {/* Crosshair vertical line & point dots */}
          {hoverIndex !== null && hoveredPoint && (
            <g className="pointer-events-none">
              <line
                x1={xScale(hoverIndex)}
                y1={pad.top}
                x2={xScale(hoverIndex)}
                y2={pad.top + plotH}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              {visibleRegions.map((rid) => {
                const val = hoveredPoint.regions[rid][metric];
                return (
                  <circle
                    key={`dot-${rid}`}
                    cx={xScale(hoverIndex)}
                    cy={yScale(val)}
                    r={rid === selectedRegion ? 4.5 : 3.5}
                    fill="#FFFFFF"
                    stroke={REGION_SERIES_COLORS[rid]}
                    strokeWidth="2"
                  />
                );
              })}
            </g>
          )}

          {/* Invisible hit columns for crisp hover snapping */}
          {data.map((pt, idx) => {
            const colW = plotW / data.length;
            return (
              <rect
                key={`hit-${pt.label}-${idx}`}
                x={xScale(idx) - colW / 2}
                y={pad.top}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIndex(idx)}
              />
            );
          })}
        </svg>

        {/* Crosshair floating readout card */}
        {hoverIndex !== null && hoveredPoint && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
            <span className="text-slate-500">
              Timestamp: <strong className="text-slate-900">{hoveredPoint.label} SGT</strong>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {visibleRegions.map((rid) => {
                const val = hoveredPoint.regions[rid][metric];
                const band = getPsiBand(hoveredPoint.regions[rid].psi24h);
                return (
                  <span key={`tip-${rid}`} className="text-slate-700">
                    {snapshot.regions[rid].name}:{' '}
                    <strong className="text-slate-900">{val}</strong>{' '}
                    <span className="text-slate-400">
                      {metric === 'psi24h' ? `(${band.label})` : 'µg/m³'}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
