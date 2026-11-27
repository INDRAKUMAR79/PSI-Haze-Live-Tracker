import { getPsiBand, PSI_BANDS, PsiBandKey, RegionalReading } from '../types/psi';

interface HealthAdvisoryProps {
  region: RegionalReading;
}

const BAND_ORDER: PsiBandKey[] = [
  'good',
  'moderate',
  'unhealthy',
  'very_unhealthy',
  'hazardous',
];

export function HealthAdvisory({ region }: HealthAdvisoryProps) {
  const activeBand = getPsiBand(region.readings.psi24h);

  const guidanceRows = [
    {
      group: 'General Public',
      recommendation: activeBand.generalPublic,
    },
    {
      group: 'Elderly, Pregnant Women & Children',
      recommendation: activeBand.vulnerableGroups,
    },
    {
      group: 'Chronic Heart or Lung Conditions',
      recommendation: activeBand.chronicConditions,
    },
    {
      group: 'N95 Respirator & Indoor Shelter',
      recommendation: activeBand.maskGuidance,
    },
  ];

  return (
    <section
      id="advisory"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            NEA Health Advisory — {region.name} Region
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Guidance calibrated to current 24-hr PSI of{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-800">
              {region.readings.psi24h}
            </span>{' '}
            ({activeBand.rangeLabel})
          </p>
        </div>

        <span className={`text-sm font-semibold ${activeBand.textClass}`}>
          {activeBand.glyph} {activeBand.label} Air Quality
        </span>
      </div>

      <p className="text-sm text-slate-700 mt-4 leading-relaxed">
        {activeBand.summary}
      </p>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 pt-5 border-t border-slate-100">
        {guidanceRows.map((item) => (
          <div key={item.group}>
            <div className="text-xs font-semibold text-slate-900">
              {item.group}
            </div>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              {item.recommendation}
            </p>
          </div>
        ))}
      </div>

      {/* NEA 5-Tier Reference Scale */}
      <div className="mt-7 pt-5 border-t border-slate-100">
        <div className="text-xs font-semibold text-slate-700 mb-3">
          Singapore NEA 24-Hour PSI Classification Scale
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {BAND_ORDER.map((key) => {
            const band = PSI_BANDS[key];
            const isCurrent = band.key === activeBand.key;
            return (
              <div
                key={key}
                className={`p-3 rounded-lg border transition-colors ${
                  isCurrent
                    ? `${band.surfaceClass} ${band.borderClass}`
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${band.textClass}`}>
                    {band.glyph} {band.label}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-xs text-slate-600 mt-1">
                  {band.rangeLabel} PSI
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
