import { RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiHealthResponse, checkApiHealth } from '../services/psiService';

interface ApiGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiGuideModal({ isOpen, onClose }: ApiGuideModalProps) {
  const [healthResult, setHealthResult] = useState<ApiHealthResponse | null>(null);
  const [isProbing, setIsProbing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleProbe = async () => {
    setIsProbing(true);
    try {
      const res = await checkApiHealth(true);
      setHealthResult(res);
    } catch {
      setHealthResult({
        ok: false,
        status: 'unreachable',
        service: 'sg-hazewatch-api',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsProbing(false);
    }
  };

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
            Serverless API Endpoints &amp; Health
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API inspector"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-600 leading-relaxed">
          <p>
            Live Singapore air quality readings are proxied through project-root serverless handlers in{' '}
            <code className="font-mono text-xs bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
              /api
            </code>{' '}
            and pulled from Data.gov.sg:
          </p>

          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs overflow-x-auto leading-relaxed space-y-1">
            <div>GET /api/psi      -&gt; api/psi.ts</div>
            <div>GET /api/health   -&gt; api/health.ts</div>
            <div className="text-slate-400 pt-2">
              Upstream: https://api-open.data.gov.sg/v2/real-time/api/psi
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <div className="text-xs">
              {healthResult ? (
                <span
                  className={`font-medium ${
                    healthResult.ok ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {healthResult.ok ? '● Healthy' : '✖ Unreachable'}
                  {healthResult.latencyMs !== undefined && (
                    <span className="font-mono tabular-nums text-slate-500 ml-2">
                      ({healthResult.latencyMs} ms · HTTP {healthResult.upstreamStatus ?? 'N/A'})
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-slate-500">
                  Test live connectivity to Data.gov.sg via /api/health
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleProbe}
              disabled={isProbing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isProbing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isProbing ? 'Checking...' : 'Check Endpoint Health'}</span>
            </button>
          </div>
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
