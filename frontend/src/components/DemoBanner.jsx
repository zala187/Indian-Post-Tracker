import React, { useState } from 'react';
import { CheckCircle2, Database, X } from 'lucide-react';
import { useFreshness } from '../context/FreshnessContext';

export default function DemoBanner() {
  const { freshness } = useFreshness();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-300 px-4 py-1.5 text-xs flex items-center justify-between gap-2 select-none">
      <div className="flex items-center space-x-2 overflow-hidden">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
        <span className="text-[11px] truncate">
          <strong className="text-white font-semibold">SEBI STATUTORY PORTFOLIOS:</strong>{' '}
          Reporting Month: <span className="font-mono text-emerald-400 font-semibold">{freshness.latestPortfolioMonthFormatted || '—'}</span> •{' '}
          Daily NAV Valued: <span className="font-mono text-blue-300">{freshness.latestNavDateFormatted || '—'}</span> •{' '}
          Zero synthetic data.
        </span>
      </div>

      <div className="flex items-center space-x-2 shrink-0">
        <div className="hidden md:flex items-center space-x-1 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/60">
          <Database className="w-3 h-3 text-slate-400" />
          <span>mf_tracker_v2</span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white p-0.5 rounded transition"
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
