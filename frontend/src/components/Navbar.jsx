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
      <div className="px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
          <button
            onClick={onOpenMobile}
            className="md:hidden p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition min-w-[40px] min-h-[40px] inline-flex items-center justify-center shrink-0"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb Navigation */}
          <nav className="flex items-center space-x-1.5 text-xs text-slate-500 font-medium min-w-0 overflow-hidden">
            <Link
              to="/funds"
              className="hover:text-blue-600 transition flex items-center text-slate-400 hover:text-slate-700 shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 stroke-[2.5] shrink-0" />
            <Link
              to="/funds"
              className={`hover:text-blue-600 transition whitespace-nowrap ${
                !subItem ? 'text-slate-900 font-semibold' : 'text-slate-500 hidden sm:inline'
              }`}
            >
              {section}
            </Link>
            {subItem && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 stroke-[2.5] hidden sm:inline shrink-0" />
                <span className="text-slate-900 font-semibold truncate max-w-[140px] sm:max-w-[260px] md:max-w-none">
                  {subItem}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right: Monthly Sync Action */}
        <div className="flex items-center shrink-0">
          <Link
            to="/admin/sync-logs"
            className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#0b1329] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>Monthly Sync</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
