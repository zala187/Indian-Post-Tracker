import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Menu,
  CheckCircle2,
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
    subItem = 'Monthly Sync Logs';
  } else if (path.startsWith('/admin/metadata')) {
    section = 'Administration';
    subItem = 'Metadata Sign-Off';
  } else if (path.startsWith('/securities/')) {
    const isin = path.split('/')[2];
    section = 'Cross-Holdings';
    subItem = `ISIN: ${isin}`;
  } else if (path.startsWith('/securities')) {
    section = 'Cross-Holdings';
    subItem = 'All Securities';
  } else if (path.startsWith('/funds/')) {
    const id = path.split('/')[2];
    section = 'Mutual Funds';
    subItem = `Fund #${id}`;
  }

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenMobile}
            className="md:hidden p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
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
              to={section === 'Cross-Holdings' ? '/securities' : '/funds'}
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

        {/* Right: Sync Status & Freshness Badges */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* NAV Valuation Date Badge */}
          <span className="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-blue-50/80 text-blue-700 border border-blue-200/80 text-xs font-mono font-medium">
            <Calendar className="w-3 h-3 text-blue-500" />
            <span>NAV: {freshness.latestNavDateFormatted || '—'}</span>
          </span>

          {/* Monthly Portfolio Vintage Button */}
          <Link
            to="/admin/sync-logs"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold shadow-xs transition"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">Portfolio:</span>
            <span>{freshness.latestPortfolioMonthFormatted || '—'}</span>
          </Link>

          {/* Verified Schema Status */}
          <div className="hidden lg:inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>SEBI Compliant</span>
          </div>
        </div>
      </div>
    </header>
  );
}
