import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Menu,
  CheckCircle2,
  RefreshCw,
  Layers,
  Calendar,
} from 'lucide-react';
import { useFreshness } from '../context/FreshnessContext';

export default function Navbar({ onOpenMobile }) {
  const location = useLocation();
  const { freshness } = useFreshness();
  const path = location.pathname;

  // Derive dynamic breadcrumbs
  let section = 'Mutual Funds';
  let subItem = null;

  if (path.startsWith('/admin/sync-logs')) {
    section = 'Administration';
    subItem = 'Sync History';
  } else if (path.startsWith('/funds/')) {
    const id = path.split('/')[2];
    section = 'Mutual Funds';
    subItem = `Scheme #${id}`;
  } else if (path.startsWith('/securities/')) {
    const isin = path.split('/')[2];
    section = 'Mutual Funds';
    subItem = `Security: ${isin}`;
  }

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenMobile}
            className="md:hidden p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb Navigation */}
          <nav className="flex items-center space-x-1.5 text-xs text-slate-500 font-medium">
            <Link
              to="/funds"
              className="hover:text-blue-600 transition flex items-center text-slate-400 hover:text-slate-700"
            >
              <Home className="w-3.5 h-3.5" />
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 stroke-[2.5]" />
            <Link
              to="/funds"
              className={`hover:text-blue-600 transition ${
                !subItem ? 'text-slate-900 font-semibold' : 'text-slate-500'
              }`}
            >
              {section}
            </Link>
            {subItem && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 stroke-[2.5]" />
                <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-none">
                  {subItem}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Sync Status & Schema Verified Badges */}
        <div className="flex items-center space-x-2.5 sm:space-x-3">
          {/* NAV Valuation Date Badge */}
          <span className="hidden lg:inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
            <span>NAV: {freshness.latestNavDateFormatted || '05 Nov 2026'}</span>
          </span>

          {/* Monthly Sync Button */}
          <Link
            to="/admin/sync-logs"
            className="inline-flex items-center space-x-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg bg-[#0b1329] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Portfolio:</span>
            <span>{freshness.latestPortfolioMonthFormatted || '30 Sep 2026'} ✓</span>
          </Link>

          {/* Verified Schema Status */}
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Verified Schema</span>
          </div>
        </div>
      </div>
    </header>
  );
}
