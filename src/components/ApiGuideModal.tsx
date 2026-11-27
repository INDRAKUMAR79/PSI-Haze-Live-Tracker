import { X } from 'lucide-react';
import { useEffect } from 'react';

interface ApiGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiGuideModal({ isOpen, onClose }: ApiGuideModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3
            id="api-guide-title"
            className="font-display text-base font-semibold text-slate-900"
          >
            Connecting the Live Singapore NEA API
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API guide"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            This frontend is wired through a single typed data adapter at{' '}
            <code className="font-mono text-xs bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
              src/services/psiService.ts
            </code>
            . When you are ready to connect live data, replace the simulated delay inside{' '}
            <code className="font-mono text-xs bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
              fetchPsiSnapshot()
            </code>{' '}
            with Singapore&apos;s public Data.gov.sg environment endpoints:
          </p>

          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs overflow-x-auto leading-relaxed">
            <div>GET https://api.data.gov.sg/v1/environment/psi</div>
            <div>GET https://api.data.gov.sg/v1/environment/pm25</div>
            <div className="text-slate-400 mt-2">
              # Regions returned: national, north, south, east, west, central
            </div>
            <div className="text-slate-400">
              # Keys: psi_twenty_four_hourly, pm25_twenty_four_hourly, pm10_twenty_four_hourly
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Use the Scenario Selector in the dashboard toolbar right now to verify how the map, trend curves, pollutant table, and health advisories adapt across every NEA air quality band.
          </p>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
