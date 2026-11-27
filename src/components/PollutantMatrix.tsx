import { ArrowUpDown, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getPsiBand, PsiSnapshot, RegionalReading, RegionId } from '../types/psi';

interface PollutantMatrixProps {
  snapshot: PsiSnapshot;
  selectedRegion: RegionId;
  onSelectRegion: (regionId: RegionId) => void;
  isLoading: boolean;
}

type SortColumn = 'name' | 'psi24h' | 'pm25_24h' | 'pm25SubIndex' | 'pm10_24h';
type SortDirection = 'asc' | 'desc';

export function PollutantMatrix({
  snapshot,
  selectedRegion,
  onSelectRegion,
  isLoading,
}: PollutantMatrixProps) {
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<SortColumn>('psi24h');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const rows = useMemo(() => {
    const list: RegionalReading[] = Object.values(snapshot.regions);
    const q = query.trim().toLowerCase();

    const filtered = q
      ? list.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.towns.toLowerCase().includes(q)
        )
      : list;

    return [...filtered].sort((a, b) => {
      if (sortCol === 'name') {
        return sortDir === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      const valA = a.readings[sortCol];
      const valB = b.readings[sortCol];
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
  }, [snapshot.regions, query, sortCol, sortDir]);

  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <section
      id="pollutants"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Sub-Index &amp; Pollutant Breakdown
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any region row to focus the map and 24-hour trend chart
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter region or town (e.g. Jurong)..."
            aria-label="Filter regions or towns"
            className="w-full pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500 tracking-wide">
              <th className="py-3 px-5">
                <button
                  type="button"
                  onClick={() => handleSort('name')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                >
                  <span>Region &amp; Planning Areas</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('psi24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer ml-auto"
                >
                  <span>24h PSI</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('pm25_24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer ml-auto"
                >
                  <span>24h PM2.5</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('pm25SubIndex')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer ml-auto"
                >
                  <span>PM2.5 Sub-Idx</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('pm10_24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer ml-auto"
                >
                  <span>24h PM10</span>
                  <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-3 px-4 text-right whitespace-nowrap">24h SO2</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">8h O3</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">1h NO2</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">8h CO</th>
              <th className="py-3 px-5 text-right whitespace-nowrap">Air Quality Band</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className="h-[52px]">
                  <td className="px-5 py-3">
                    <div className="h-4 w-36 bg-slate-100 rounded animate-pulse" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-10 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-10 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-10 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-10 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-8 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-8 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-8 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 w-10 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="h-4 w-20 bg-slate-100 rounded animate-pulse ml-auto" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 px-5 text-center">
                  <p className="text-sm font-medium text-slate-900">
                    No monitoring regions match &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try searching for North, South, East, West, Central, or a Singapore town such as Changi or Tuas.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Clear Filter
                  </button>
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const band = getPsiBand(row.readings.psi24h);
                const isSelected = selectedRegion === row.id;

                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectRegion(row.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-slate-100/90 hover:bg-slate-100'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900 flex items-center gap-2">
                        <span>{row.name}</span>
                        {isSelected && (
                          <span className="text-[11px] font-normal text-slate-500">
                            · Selected
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">
                        {row.towns}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {row.readings.psi24h}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.readings.pm25_24h}
                      <span className="text-[11px] text-slate-400 ml-1">µg/m³</span>
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.readings.pm25SubIndex}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {row.readings.pm10_24h}
                      <span className="text-[11px] text-slate-400 ml-1">µg/m³</span>
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {row.readings.so2_24h}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {row.readings.o3_8h}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {row.readings.no2_1h}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {row.readings.co_8h.toFixed(2)}
                    </td>

                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <span className={`text-xs font-semibold ${band.textClass}`}>
                        {band.glyph} {band.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 bg-slate-50/50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          Units: PM2.5, PM10, SO2, O3, NO2 in µg/m³ · CO in mg/m³ · PSI &amp; Sub-Index are dimensionless
        </span>
        <span>Updated {new Date(snapshot.updatedAt).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' })} SGT</span>
      </div>
    </section>
  );
}
