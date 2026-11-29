import React, { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Layers,
  TrendingUp,
  Database,
  Activity,
  X,
  ShieldCheck,
  HelpCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Info,
  ChevronRight,
} from 'lucide-react';
import api from '../api/client';
import { useFreshness } from '../context/FreshnessContext';

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { freshness } = useFreshness();
  const [stats, setStats] = useState({
    schemesCount: null,
    holdingsCount: null,
    securitiesCount: null,
    familiesCount: null,
    verifiedFamiliesCount: null,
  });
  const [showMetricsGuide, setShowMetricsGuide] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchCounts() {
      const [fundsRes, verifiedFamRes, secRes, syncSumRes] = await Promise.allSettled([
        api.getFunds({ group_by: 'family', limit: 1 }),
        api.getFunds({ group_by: 'family', portfolio_status: 'PORTFOLIO_VERIFIED', limit: 1 }),
        api.getSecurities({ limit: 1 }),
        api.getSyncSummary(),
      ]);
      if (!active) return;
      setStats((prev) => ({
        schemesCount:
          fundsRes.status === 'fulfilled'
            ? (fundsRes.value?.pagination?.totalSchemes ?? fundsRes.value?.pagination?.total ?? prev.schemesCount)
            : prev.schemesCount,
        familiesCount:
          fundsRes.status === 'fulfilled'
            ? (fundsRes.value?.pagination?.totalFamilies ?? fundsRes.value?.pagination?.total ?? prev.familiesCount)
            : prev.familiesCount,
        verifiedFamiliesCount:
          verifiedFamRes.status === 'fulfilled'
            ? (verifiedFamRes.value?.pagination?.totalFamilies ?? verifiedFamRes.value?.pagination?.total ?? prev.verifiedFamiliesCount)
            : prev.verifiedFamiliesCount,
        securitiesCount:
          secRes.status === 'fulfilled'
            ? (secRes.value?.pagination?.total ?? prev.securitiesCount)
            : prev.securitiesCount,
        holdingsCount:
          syncSumRes.status === 'fulfilled'
            ? (syncSumRes.value?.data?.totalHoldingsProcessed ?? prev.holdingsCount)
            : prev.holdingsCount,
      }));
    }
    fetchCounts();
    return () => {
      active = false;
    };
  }, []);

  const totalSchemesDisplay = freshness.totalSchemesCount ?? stats.schemesCount;
  const currentVerifiedDisplay = freshness.verifiedSchemesCount ?? freshness.currentVerifiedSchemesCount;
  const historicalSchemesDisplay = freshness.historicalSchemesCount;
  const unavailableSchemesDisplay = freshness.unavailableSchemesCount;
  const totalFilingsDisplay = freshness.totalVerifiedUniverse;

  const metricDefinitions = useMemo(
    () => [
      {
        term: 'AMFI Schemes',
        badge:
          totalSchemesDisplay !== null && totalSchemesDisplay !== undefined
            ? `${Number(totalSchemesDisplay).toLocaleString('en-IN')} Schemes`
            : 'Master Registry',
        description:
          'Every registered statutory mutual fund option variant in India, including Direct and Regular plans across Growth and IDCW options.',
        color: 'text-indigo-400 bg-indigo-950/60 border-indigo-800/60',
      },
      {
        term: 'Distinct Fund Families',
        badge:
          stats.familiesCount !== null
            ? `${stats.familiesCount.toLocaleString('en-IN')} Families`
            : 'Deduplicated Strategies',
        description:
          'Unique underlying investment strategies / portfolios. De-duplicates companion Direct, Regular, Growth and IDCW plans to represent the true scheme corpus.',
        color: 'text-blue-400 bg-blue-950/60 border-blue-800/60',
      },
      {
        term: 'Verified Schemes (Current)',
        badge:
          currentVerifiedDisplay !== null && currentVerifiedDisplay !== undefined
            ? `${Number(currentVerifiedDisplay).toLocaleString('en-IN')} Current`
            : 'Current Filings',
        description:
          'Schemes with authentic current-period statutory portfolio disclosures reconciled from official AMC fact sheets and monthly workbooks.',
        color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60',
      },
      {
        term: 'Historical Schemes',
        badge:
          historicalSchemesDisplay !== null && historicalSchemesDisplay !== undefined
            ? `${Number(historicalSchemesDisplay).toLocaleString('en-IN')} Historical`
            : 'Preserved Baselines',
        description:
          'Statutory portfolio disclosures preserved authentically from prior reporting periods, kept separate from current verified coverage without altering history.',
        color: 'text-amber-400 bg-amber-950/60 border-amber-800/60',
      },
      {
        term: 'Unavailable Schemes',
        badge:
          unavailableSchemesDisplay !== null && unavailableSchemesDisplay !== undefined
            ? `${Number(unavailableSchemesDisplay).toLocaleString('en-IN')} Pending`
            : 'Disclosures Pending',
        description:
          'Valid schemes in the AMFI master for which a monthly portfolio workbook has not yet been published or ingested into the tracker.',
        color: 'text-slate-400 bg-slate-800/80 border-slate-700/60',
      },
      {
        term: 'Portfolio Holdings',
        badge:
          stats.holdingsCount !== null
            ? `${stats.holdingsCount.toLocaleString('en-IN')} Records`
            : 'Verified Positions',
        description:
          'Individual verified security positions (stocks, debentures, treasury bills, repo cash) disclosed across official monthly fund portfolios.',
        color: 'text-purple-400 bg-purple-950/60 border-purple-800/60',
      },
      {
        term: 'Underlying Securities',
        badge:
          stats.securitiesCount !== null
            ? `${stats.securitiesCount.toLocaleString('en-IN')} ISINs`
            : 'Security Master',
        description:
          'Unique financial instruments identified by statutory ISIN (equities, bonds, money-market assets) indexed in the tracker.',
        color: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60',
      },
    ],
    [
      totalSchemesDisplay,
      stats.familiesCount,
      stats.holdingsCount,
      stats.securitiesCount,
      currentVerifiedDisplay,
      historicalSchemesDisplay,
      unavailableSchemesDisplay,
    ]
  );

  const navContent = (
    <div className="flex flex-col h-full bg-[#090e1a] text-slate-300 border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-blue-500/20 ring-1 ring-blue-400/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-sm sm:text-base text-white tracking-tight">
                India MF Tracker
              </span>
              <span className="bg-blue-900/60 text-blue-300 border border-blue-500/40 text-[9px] font-bold px-1.5 py-0.2 rounded font-mono uppercase tracking-wider">
                V2
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight mt-0.5 font-medium">
              Institutional Holdings Research
            </p>
          </div>
        </div>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-slate-800 transition"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <div className="px-3 py-4 space-y-1">
        <div className="px-3 mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            RESEARCH MODULES
          </span>
          <span className="text-[10px] text-slate-500 font-mono">SEBI DATA</span>
        </div>

        {/* 1. Mutual Funds Explorer */}
        <NavLink
          to="/funds"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-blue-600/15 text-white border-l-4 border-blue-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <TrendingUp
                  className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`}
                />
                <span>Fund Explorer</span>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {stats.familiesCount !== null ? stats.familiesCount.toLocaleString('en-IN') : '—'}
              </span>
            </>
          )}
        </NavLink>

        {/* 2. Stock Cross-Holdings */}
        <NavLink
          to="/securities"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-blue-600/15 text-white border-l-4 border-blue-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2 min-w-0">
                <Layers
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`}
                />
                <span className="truncate">Stock Cross-Holdings</span>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ml-1 ${
                  isActive
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {stats.securitiesCount !== null ? `${stats.securitiesCount.toLocaleString('en-IN')} ISINs` : '—'}
              </span>
            </>
          )}
        </NavLink>

        {/* 3. Monthly Sync Logs */}
        <NavLink
          to="/admin/sync-logs"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-blue-600/15 text-white border-l-4 border-blue-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <Database
                  className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`}
                />
                <span>Monthly Sync Logs</span>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                Audit
              </span>
            </>
          )}
        </NavLink>

        {/* 4. Metadata Approval */}
        <NavLink
          to="/admin/metadata"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-blue-600/15 text-white border-l-4 border-blue-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex items-center space-x-2.5">
                <ShieldCheck
                  className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`}
                />
                <span>Metadata Sign-Off</span>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                Admin
              </span>
            </>
          )}
        </NavLink>
      </div>

      {/* Metrics & Architecture Guide Toggle Pill */}
      <div className="px-3 pt-1">
        <button
          type="button"
          onClick={() => setShowMetricsGuide(true)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/60 text-slate-300 text-xs font-medium transition group"
        >
          <div className="flex items-center space-x-2">
            <Info className="w-3.5 h-3.5 text-blue-400 group-hover:text-blue-300" />
            <span>Metrics Definition Guide</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Verified Coverage Indicators */}
      <div className="mx-3 mt-4 p-3.5 rounded-xl bg-[#0f172a] border border-slate-800 text-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-400">
            PORTFOLIO COVERAGE
          </span>
          <span className="inline-flex items-center space-x-1 px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>
              {freshness.latestPortfolioMonthFormatted && freshness.latestPortfolioMonthFormatted !== '—'
                ? freshness.latestPortfolioMonthFormatted
                : 'Loading'}
            </span>
          </span>
        </div>

        <div className="space-y-1.5 pt-1 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">AMFI Scheme Variants:</span>
            <span className="font-mono text-white font-semibold">
              {totalSchemesDisplay !== null && totalSchemesDisplay !== undefined
                ? Number(totalSchemesDisplay).toLocaleString('en-IN')
                : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Fund Families (Distinct):</span>
            <span className="font-mono text-blue-300 font-semibold">
              {stats.familiesCount !== null ? stats.familiesCount.toLocaleString('en-IN') : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Statutory Filings:</span>
            <span className="font-mono text-emerald-400 font-semibold">
              {totalFilingsDisplay !== null && totalFilingsDisplay !== undefined
                ? `${Number(totalFilingsDisplay).toLocaleString('en-IN')}${
                    stats.verifiedFamiliesCount !== null
                      ? ` (${stats.verifiedFamiliesCount.toLocaleString('en-IN')} Fam)`
                      : ''
                  }`
                : '—'}
            </span>
          </div>
          {currentVerifiedDisplay !== null && currentVerifiedDisplay !== undefined && (
            <div className="flex items-center justify-between text-[10px] text-slate-400 pl-2 border-l border-slate-800">
              <span>Current / Historical:</span>
              <span className="font-mono text-slate-300">
                {Number(currentVerifiedDisplay).toLocaleString('en-IN')} /{' '}
                {Number(historicalSchemesDisplay ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Tracked Securities:</span>
            <span className="font-mono text-cyan-300 font-semibold">
              {stats.securitiesCount !== null ? `${stats.securitiesCount.toLocaleString('en-IN')} ISINs` : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Engine & Freshness Status Footer */}
      <div className="mt-auto p-3.5 mx-3 mb-4 rounded-xl bg-[#0f172a] border border-slate-800 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-slate-300 text-xs">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-semibold text-white">Backend Engine</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
            Fastify :5001
          </span>
        </div>

        <div className="space-y-1 pt-1.5 border-t border-slate-800/80 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Today's Date:</span>
            <span className="font-mono text-slate-200">
              {freshness.currentDateFormatted || '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Daily NAV Valued:</span>
            <span className="font-mono text-blue-300 font-semibold">
              {freshness.latestNavDateFormatted || '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Reporting Month:</span>
            <span className="font-mono text-emerald-300 font-semibold">
              {freshness.latestPortfolioMonthFormatted || '—'}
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

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#090e1a]">
            {navContent}
          </div>
        </div>
      )}

      {/* Metrics Architecture Guide Modal */}
      {showMetricsGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">System Data Architecture & Terminology</h3>
                  <p className="text-xs text-slate-400">Clarification of distinct financial metrics in the platform</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMetricsGuide(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              {metricDefinitions.map((def) => (
                <div key={def.term} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{def.term}</span>
                    <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${def.color}`}>
                      {def.badge}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-normal">{def.description}</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMetricsGuide(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-xs transition"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
