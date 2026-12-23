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
                Indian MF Tracker
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
              Mutual Fund & Holdings Explorer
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

        {/* Monthly Sync */}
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
            <div className="flex items-center space-x-2.5">
              <Database
                className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`}
              />
              <span>Monthly Sync</span>
            </div>
          )}
        </NavLink>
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
