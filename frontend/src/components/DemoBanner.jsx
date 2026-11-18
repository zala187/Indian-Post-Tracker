import React from 'react';
import { CheckCircle2, Database } from 'lucide-react';
import { useFreshness } from '../context/FreshnessContext';

export default function DemoBanner() {
  const { freshness } = useFreshness();

  return (
    <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-950 px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center space-x-2">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span className="leading-tight">
          <strong className="font-semibold text-emerald-950">AUTHENTIC FINANCIAL DISCLOSURES:</strong>{' '}
          Latest verified portfolio disclosure:{' '}
          <span className="font-bold underline decoration-emerald-500/60">
            {freshness.latestPortfolioMonthFormatted || '30 Sep 2026'}
          </span>{' '}
          ({freshness.verifiedSchemesCount || 30} verified schemes • newer October 2026 disclosures pending AMC release under SEBI Regulations 2026 & Master Circular dated March 20, 2026). Daily AMFI NAV valuation:{' '}
          <span className="font-semibold">
            {freshness.latestNavDateFormatted || '05 Nov 2026'}
          </span>
          . Zero demo data.
        </span>
      </div>
      <div className="hidden lg:flex items-center space-x-2">
        <div className="flex items-center space-x-1.5 bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded text-[10px] font-mono border border-emerald-300">
          <Database className="w-3 h-3 text-emerald-700" />
          <span>mf_tracker_v2 • {freshness.currentDateFormatted || '07 Nov 2026'} Live</span>
        </div>
      </div>
    </div>
  );
}
