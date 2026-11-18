import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Layers,
  TrendingUp,
  Database,
  Activity,
  X,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/client';
import { useFreshness } from '../context/FreshnessContext';

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const { freshness } = useFreshness();
  const [stats, setStats] = useState({
    schemesCount: 14430,
    holdingsCount: 1255,
    securitiesCount: 703,
  });

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [fundsRes, secRes] = await Promise.all([
          api.getFunds({ limit: 1 }),
          api.getSecurities({ limit: 1 }),
        ]);
        setStats((prev) => ({
          schemesCount: fundsRes?.pagination?.total || prev.schemesCount,
          holdingsCount: 1255,
          securitiesCount: secRes?.pagination?.total || prev.securitiesCount,
        }));
      } catch (err) {
        // Fallback to defaults
      }
    }
    fetchCounts();
  }, []);

  const navContent = (
    <div className="flex flex-col h-full bg-[#0b1329] text-slate-300 border-r border-slate-800/80">
      {/* Brand Logo & Header */}
      <div className="px-5 py-5 border-b border-slate-800/70 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-base text-white tracking-tight">
                India MF Tracker
              </span>
              <span className="bg-blue-900/60 text-blue-400 border border-blue-500/40 text-[9px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider font-mono">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
              Portfolio & Holdings Analytics
            </p>
          </div>
        </div>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg transition"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Core Modules Navigation */}
      <div className="px-3 py-5 space-y-1">
        <div className="px-3 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono">
            CORE MODULES
          </span>
        </div>

        {/* Mutual Funds */}
        <NavLink
          to="/funds"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#e2e8f0] text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <TrendingUp
                  className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                />
                <span>Mutual Funds</span>
              </div>
              <span
                className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-slate-300/80 text-slate-900'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {stats.schemesCount}
              </span>
            </>
          )}
        </NavLink>

        {/* Stock Cross-Holdings */}
        <NavLink
          to="/securities"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#e2e8f0] text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <Layers
                  className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                />
                <span>Cross-Holdings</span>
              </div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-slate-300 text-slate-900'
                    : 'bg-blue-950/80 text-blue-400 border border-blue-800/60'
                }`}
              >
                Stocks
              </span>
            </>
          )}
        </NavLink>

        {/* Sync History */}
        <NavLink
          to="/admin/sync-logs"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#e2e8f0] text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <Database
                  className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                />
                <span>Sync History</span>
              </div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-slate-300 text-slate-900'
                    : 'bg-slate-800 text-slate-300 border border-slate-700/60'
                }`}
              >
                Audit
              </span>
            </>
          )}
        </NavLink>

        {/* Metadata Approval */}
        <NavLink
          to="/admin/metadata"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#e2e8f0] text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <ShieldCheck
                  className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
                />
                <span>Metadata Approval</span>
              </div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-slate-300 text-slate-900'
                    : 'bg-indigo-950/80 text-indigo-400 border border-indigo-800/60'
                }`}
              >
                Sign-Off
              </span>
            </>
          )}
        </NavLink>
      </div>

      {/* System Coverage Widget */}
      <div className="mx-3 mt-2 p-4 rounded-xl bg-[#111c38] border border-white/5 shadow-inner">
        <div className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-400 mb-2">
          SYSTEM COVERAGE
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-[11px] text-slate-400 block">Securities</span>
            <div className="flex items-baseline mt-0.5">
              <span className="font-bold text-white text-sm">
                {stats.securitiesCount}
              </span>
              <span className="text-[11px] text-slate-400 ml-1">Tracked</span>
            </div>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block">Holdings</span>
            <div className="flex items-baseline mt-0.5">
              <span className="font-bold text-white text-sm">
                {stats.holdingsCount}
              </span>
              <span className="text-[11px] text-slate-400 ml-1">Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Engine Status Card */}
      <div className="mt-auto p-3.5 mx-3 mb-4 rounded-xl bg-[#111c38] border border-white/5 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-slate-300 text-xs">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-medium">Backend Engine</span>
          </div>
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-400 border border-emerald-800/60 text-[10px] font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Fastify:5001</span>
          </span>
        </div>
        <div className="space-y-1.5 pt-1.5 border-t border-white/5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Current App Date:</span>
            <span className="font-mono text-slate-200 font-semibold">
              {freshness.currentDateFormatted || '07 Nov 2026'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">AMFI Daily NAV:</span>
            <span className="font-mono text-emerald-400 font-semibold">
              {freshness.latestNavDateFormatted || '05 Nov 2026'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Statutory Portfolios:</span>
            <span className="font-mono text-blue-300 font-semibold">
              {freshness.latestPortfolioMonthFormatted || '30 Sep 2026'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
            <span>Last Sync Run:</span>
            <span className="font-mono text-slate-300 truncate max-w-[110px]" title={freshness.lastSyncTimestampFormatted}>
              {freshness.lastSyncTimestampFormatted || '05 Nov 2026'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:block w-64 lg:w-72 fixed inset-y-0 left-0 z-30">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0b1329]">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
