import { Code2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiGuideModal } from './components/ApiGuideModal';
import { Header } from './components/Header';
import { HealthAdvisory } from './components/HealthAdvisory';
import { PollutantMatrix } from './components/PollutantMatrix';
import { SingaporeMap } from './components/SingaporeMap';
import { TrendChart } from './components/TrendChart';
import { createScenarioSnapshot, SCENARIO_OPTIONS } from './data/mockPsiScenarios';
import { fetchPsiSnapshot } from './services/psiService';
import {
  DataMode,
  getPm25BandLabel,
  getPsiBand,
  PsiSnapshot,
  RegionId,
} from './types/psi';

const REGION_TABS: Array<{ id: RegionId; label: string }> = [
  { id: 'national', label: 'National' },
  { id: 'north', label: 'North' },
  { id: 'south', label: 'South' },
  { id: 'east', label: 'East' },
  { id: 'west', label: 'West' },
  { id: 'central', label: 'Central' },
];

export default function App() {
  const [dataMode, setDataMode] = useState<DataMode>('live');
  const [snapshot, setSnapshot] = useState<PsiSnapshot>(() =>
    createScenarioSnapshot('good', 0)
  );
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('national');
  const [isRefreshing, setIsRefreshing] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [isApiGuideOpen, setIsApiGuideOpen] = useState(false);

  const loadModeData = useCallback(
    async (mode: DataMode, count = 0) => {
      setIsRefreshing(true);
      setLiveError(null);
      try {
        const nextSnapshot = await fetchPsiSnapshot(mode, count);
        setSnapshot(nextSnapshot);
      } catch (err) {
        if (mode === 'live') {
          setLiveError(
            err instanceof Error
              ? err.message
              : 'Unable to reach /api/psi for live readings.'
          );
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadModeData('live', 0);
  }, [loadModeData]);

  const handleRefresh = useCallback(async () => {
    const nextCount = refreshCount + 1;
    setRefreshCount(nextCount);
    await loadModeData(dataMode, nextCount);
  }, [dataMode, refreshCount, loadModeData]);

  const handleModeChange = useCallback(
    async (nextMode: DataMode) => {
      setDataMode(nextMode);
      setRefreshCount(0);
      await loadModeData(nextMode, 0);
    },
    [loadModeData]
  );

  const activeRegion = snapshot.regions[selectedRegion];
  const activeBand = getPsiBand(activeRegion.readings.psi24h);
  const pm25Status = getPm25BandLabel(activeRegion.readings.pm25_24h);
  const formattedTime = new Date(snapshot.updatedAt).toLocaleTimeString('en-SG', {
    timeZone: 'Asia/Singapore',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header isRefreshing={isRefreshing} onRefresh={handleRefresh} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Hero Intro & Live / Scenario Toolbar */}
        <section aria-label="Dashboard controls" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{snapshot.sourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span>5 Regional Stations</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Updated {formattedTime} SGT</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
                Live PSI &amp; Regional Haze Monitor
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setIsApiGuideOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>API Endpoints</span>
            </button>
          </div>

          {liveError && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900"
            >
              <span>
                <strong>Live feed issue:</strong> {liveError} Showing last available regional snapshot.
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                className="px-3 py-1.5 font-semibold text-rose-900 bg-white border border-rose-200 hover:bg-rose-100 rounded-lg cursor-pointer whitespace-nowrap"
              >
                Retry Live Feed
              </button>
            </div>
          )}

          {/* Data Source & Scenario Preview Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium text-slate-600 px-1">
              Data Source &amp; Scenario:
            </div>
            <div
              role="group"
              aria-label="Data source and scenario selector"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => handleModeChange('live')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  dataMode === 'live'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Live NEA Feed
              </button>
              {SCENARIO_OPTIONS.map((opt) => {
                const isActive = opt.id === dataMode;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleModeChange(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Primary Focal Stage: Regional PSI Readout + Interactive Singapore Map */}
        <section
          id="live-map"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left Column: Selected Station Primary Telemetry */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Selected Station</div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {activeRegion.name} Region
                  </h2>
                </div>
                <span className={`text-xs font-semibold ${activeBand.textClass}`}>
                  {activeBand.glyph} {activeBand.label}
                </span>
              </div>

              {/* Hero PSI Display */}
              <div className="py-6 border-b border-slate-100">
                <div className="text-xs font-medium text-slate-500">
                  24-Hour Pollutant Standards Index
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-mono tabular-nums text-6xl font-semibold tracking-tight text-slate-900">
                    {activeRegion.readings.psi24h}
                  </span>
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div className="font-mono uppercase tracking-wide text-slate-400">
                      PSI
                    </div>
                    <div className="font-mono tabular-nums text-slate-700">
                      {activeRegion.delta1h >= 0
                        ? `+${activeRegion.delta1h}`
                        : activeRegion.delta1h}{' '}
                      vs 1h ago
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  {activeRegion.towns}
                </p>
              </div>

              {/* Core Sub-Metrics separated by clean hairlines */}
              <div className="grid grid-cols-2 gap-4 py-5 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">24-hr PM2.5</div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-0.5">
                    {activeRegion.readings.pm25_24h}
                    <span className="text-xs font-normal text-slate-400 ml-1">
                      µg/m³
                    </span>
                  </div>
                  <div className={`text-[11px] font-medium mt-0.5 ${pm25Status.textClass}`}>
                    {pm25Status.label} · Sub-idx {activeRegion.readings.pm25SubIndex}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500">24-hr PM10</div>
                  <div className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-0.5">
                    {activeRegion.readings.pm10_24h}
                    <span className="text-xs font-normal text-slate-400 ml-1">
                      µg/m³
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Coarse particulate
                  </div>
                </div>

                {snapshot.wind ? (
                  <>
                    <div>
                      <div className="text-xs text-slate-500">Monsoon &amp; Wind</div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-1">
                        {snapshot.wind.compass} · {snapshot.wind.speedKmh} km/h
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {snapshot.wind.monsoonPhase}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500">Ambient Conditions</div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-1">
                        {snapshot.wind.temperatureC.toFixed(1)}°C · {snapshot.wind.humidityPct}% RH
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Visibility {snapshot.wind.visibilityKm.toFixed(1)} km
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-xs text-slate-500">1-hr NO2 Max</div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-1">
                        {activeRegion.readings.no2_1h} µg/m³
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        8-hr O3: {activeRegion.readings.o3_8h} µg/m³
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500">24-hr SO2 / CO</div>
                      <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-1">
                        {activeRegion.readings.so2_24h} µg/m³ · {activeRegion.readings.co_8h.toFixed(2)} mg/m³
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Data.gov.sg v2 real-time
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Quick Regional Switcher List */}
            <div className="pt-4">
              <div className="text-xs font-medium text-slate-500 mb-2">
                Switch Monitoring Region
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {REGION_TABS.map((tab) => {
                  const r = snapshot.regions[tab.id];
                  const rBand = getPsiBand(r.readings.psi24h);
                  const active = selectedRegion === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedRegion(tab.id)}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-[11px] font-medium truncate">
                        {tab.label}
                      </div>
                      <div
                        className={`font-mono tabular-nums text-xs font-semibold mt-0.5 ${
                          active ? 'text-white' : rBand.textClass
                        }`}
                      >
                        {r.readings.psi24h}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Singapore Cartographic Map */}
          <div className="lg:col-span-8">
            <SingaporeMap
              snapshot={snapshot}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
            />
          </div>
        </section>

        {/* Section 2: 24-Hour Time Series Chart */}
        <TrendChart snapshot={snapshot} selectedRegion={selectedRegion} />

        {/* Section 3: Full Pollutant Sub-Index Matrix */}
        <PollutantMatrix
          snapshot={snapshot}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
          isLoading={isRefreshing}
        />

        {/* Section 4: Dynamic NEA Health Advisory */}
        <HealthAdvisory region={activeRegion} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            SG HazeWatch · Singapore Regional PSI &amp; Particulate Matter Console
          </div>
          <div>
            Live data sourced from Data.gov.sg real-time PSI API via /api/psi
          </div>
        </div>
      </footer>

      <ApiGuideModal
        isOpen={isApiGuideOpen}
        onClose={() => setIsApiGuideOpen(false)}
      />
    </div>
  );
}
