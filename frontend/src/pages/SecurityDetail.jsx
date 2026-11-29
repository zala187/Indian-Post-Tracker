import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  TrendingUp,
  Layers,
  Search,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Tag,
  Briefcase,
  ArrowUpDown,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Coins,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';
import { CardSkeleton, TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import { AssetTypeBadge, PlanBadge, OptionBadge } from '../components/StatusBadge';
import {
  formatCroresFromInr,
  formatQuantity,
  formatPercentage,
  formatDisplayDate,
} from '../utils/formatters';
import { extractFundFamilyName } from '../utils/fundGrouping';

export default function SecurityDetail() {
  const { isin } = useParams();
  const navigate = useNavigate();

  const [securityData, setSecurityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick search / jump state
  const [quickSearch, setQuickSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Table filter & sort state
  const [fundSearch, setFundSearch] = useState('');
  const [tableSortBy, setTableSortBy] = useState('value'); // 'value', 'weight', 'shares', 'name'
  const [tableSortOrder, setTableSortOrder] = useState('desc'); // 'desc', 'asc'

  // Expanded fund families
  const [expandedFamilies, setExpandedFamilies] = useState(new Set());

  const toggleFamilyExpand = (familyKey) => {
    setExpandedFamilies((prev) => {
      const next = new Set(prev);
      if (next.has(familyKey)) {
        next.delete(familyKey);
      } else {
        next.add(familyKey);
      }
      return next;
    });
  };

  const loadSecurity = useCallback(() => {
    setLoading(true);
    setError(null);

    api.getSecurityByIsin(isin)
      .then((res) => {
        setSecurityData(res.data);
      })
      .catch((err) => {
        setError(err.message || `Failed to fetch security details for ISIN: ${isin}`);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isin]);

  useEffect(() => {
    loadSecurity();
  }, [loadSecurity]);

  // Debounced Quick Search
  useEffect(() => {
    if (!quickSearch.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(() => {
      setSearching(true);
      api.getSecurities({ search: quickSearch.trim(), limit: 6 })
        .then((res) => {
          setSearchResults(res.data || []);
          setShowDropdown(true);
        })
        .catch(() => {
          setSearchResults([]);
        })
        .finally(() => {
          setSearching(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [quickSearch]);

  const { security, summary, holdingFunds = [] } = securityData || {};

  // Group holdings into distinct fund families
  const fundFamilies = useMemo(() => {
    if (!holdingFunds || holdingFunds.length === 0) return [];

    const familyMap = new Map();

    holdingFunds.forEach((h) => {
      const amcId = h.amc?.id || h.amc?.name || 'unknown';
      const cleanSchemeName = (h.schemeName || h.fundName || '').replace(' [DEMO FIXTURE]', '');
      const familyName = extractFundFamilyName(cleanSchemeName);
      const familyKey = `${amcId}:::${familyName.toLowerCase()}`;

      if (!familyMap.has(familyKey)) {
        familyMap.set(familyKey, {
          familyKey,
          schemeName: familyName,
          amc: h.amc,
          category: h.category,
          portfolioMonth: h.portfolioMonth,
          variants: [],
          // To prevent double counting in family level, take the maximum market value/quantity reported among Direct/Regular plans
          maxMarketValueInInr: 0,
          maxQuantity: 0,
          maxPercentageOfNav: 0,
        });
      }

      const fam = familyMap.get(familyKey);
      fam.variants.push(h);

      const mktVal = Number(h.marketValueInInr) || 0;
      const qty = Number(h.quantity) || 0;
      const pct = Number(h.percentageOfNav) || 0;

      if (mktVal > fam.maxMarketValueInInr) fam.maxMarketValueInInr = mktVal;
      if (qty > fam.maxQuantity) fam.maxQuantity = qty;
      if (pct > fam.maxPercentageOfNav) fam.maxPercentageOfNav = pct;
    });

    return Array.from(familyMap.values());
  }, [holdingFunds]);

  // Filter and sort the grouped fund families
  const filteredFamilies = useMemo(() => {
    return fundFamilies
      .filter((fam) => {
        if (!fundSearch.trim()) return true;
        const q = fundSearch.toLowerCase();
        const matchFamily = fam.schemeName?.toLowerCase().includes(q);
        const matchAmc = fam.amc?.name?.toLowerCase().includes(q);
        const matchCategory = fam.category?.toLowerCase().includes(q);
        const matchVariant = fam.variants.some(
          (v) => v.schemeCode?.includes(q) || v.isin?.toLowerCase().includes(q)
        );
        return matchFamily || matchAmc || matchCategory || matchVariant;
      })
      .sort((a, b) => {
        let comp = 0;
        if (tableSortBy === 'value') {
          comp = b.maxMarketValueInInr - a.maxMarketValueInInr;
        } else if (tableSortBy === 'weight') {
          comp = b.maxPercentageOfNav - a.maxPercentageOfNav;
        } else if (tableSortBy === 'shares') {
          comp = b.maxQuantity - a.maxQuantity;
        } else if (tableSortBy === 'name') {
          comp = a.schemeName.localeCompare(b.schemeName);
        }
        return tableSortOrder === 'asc' ? -comp : comp;
      });
  }, [fundFamilies, fundSearch, tableSortBy, tableSortOrder]);

  const toggleSort = (col) => {
    if (tableSortBy === col) {
      setTableSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setTableSortBy(col);
      setTableSortOrder('desc');
    }
  };

  // Compute fallback period breakdown if summary sub-objects are absent
  const periodStats = useMemo(() => {
    const curFamMap = new Map();
    const histFamMap = new Map();
    let curSchemes = 0;
    let histSchemes = 0;

    (holdingFunds || []).forEach((h) => {
      const amcId = h.amc?.id || h.amc?.name || 'unknown';
      const cleanName = (h.schemeName || h.fundName || '').replace(' [DEMO FIXTURE]', '');
      const famKey = `${amcId}:::${extractFundFamilyName(cleanName).toLowerCase()}`;
      const isCurrent =
        h.isCurrentPeriod !== undefined
          ? Boolean(h.isCurrentPeriod)
          : Boolean(h.portfolioMonth && h.portfolioMonth >= '2026-01-01');
      const mktVal = Number(h.marketValueInInr) || 0;

      if (isCurrent) {
        curSchemes += 1;
        if (!curFamMap.has(famKey) || mktVal > curFamMap.get(famKey)) {
          curFamMap.set(famKey, mktVal);
        }
      } else {
        histSchemes += 1;
        if (!histFamMap.has(famKey) || mktVal > histFamMap.get(famKey)) {
          histFamMap.set(famKey, mktVal);
        }
      }
    });

    const curFallbackInr = Array.from(curFamMap.values()).reduce((acc, v) => acc + v, 0);
    const histFallbackInr = Array.from(histFamMap.values()).reduce((acc, v) => acc + v, 0);

    return {
      currentValueInr:
        summary?.currentPeriod?.totalMarketValueInInr !== undefined &&
        summary?.currentPeriod?.totalMarketValueInInr !== null
          ? Number(summary.currentPeriod.totalMarketValueInInr)
          : curFallbackInr,
      currentSchemes:
        summary?.currentPeriod?.totalFundsHolding !== undefined &&
        summary?.currentPeriod?.totalFundsHolding !== null
          ? Number(summary.currentPeriod.totalFundsHolding)
          : curSchemes,
      historicalValueInr:
        summary?.historicalBaseline?.totalMarketValueInInr !== undefined &&
        summary?.historicalBaseline?.totalMarketValueInInr !== null
          ? Number(summary.historicalBaseline.totalMarketValueInInr)
          : histFallbackInr,
      historicalSchemes:
        summary?.historicalBaseline?.totalFundsHolding !== undefined &&
        summary?.historicalBaseline?.totalFundsHolding !== null
          ? Number(summary.historicalBaseline.totalFundsHolding)
          : histSchemes,
    };
  }, [holdingFunds, summary]);

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error || !securityData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate('/securities')}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cross-Holdings Explorer</span>
        </button>
        <ErrorMessage
          title="Security Not Found"
          message={error || `Could not find security with ISIN '${isin}'.`}
          onRetry={loadSecurity}
        />
      </div>
    );
  }

  // Deduplicated distinct counts
  const distinctFamilyCount = summary?.totalDistinctFundFamilies ?? fundFamilies.length;
  const individualSchemeCount = summary?.totalSchemesHolding ?? summary?.totalFundsHolding ?? holdingFunds.length;
  const totalVerifiedHoldingValueInr = summary?.totalMarketValueInInr ?? 0;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Navigation & Quick Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5">
          <Link
            to="/securities"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Securities</span>
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-xs font-mono font-semibold text-slate-700">
            {security.isin}
          </span>
        </div>

        {/* Quick Search Another Security */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            onFocus={() => {
              if (searchResults.length > 0) setShowDropdown(true);
            }}
            placeholder="Jump to another stock / ISIN..."
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 text-xs placeholder-slate-400 focus:outline-none focus:border-blue-500 transition bg-white"
          />
          {showDropdown && searchResults.length > 0 && (
            <div className="absolute right-0 left-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 max-h-64 overflow-y-auto">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setQuickSearch('');
                    setShowDropdown(false);
                    navigate(`/securities/${item.isin}`);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 transition flex items-center justify-between text-xs"
                >
                  <div className="truncate mr-2">
                    <div className="font-bold text-slate-900 truncate">{item.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {item.isin} {item.ticker && `• ${item.ticker}`}
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-blue-600 font-mono whitespace-nowrap">
                    {item.fundsCount || 0} schemes
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Security Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        {/* Badges Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <AssetTypeBadge type={security.assetType} />

          {/* NSE Ticker Badge */}
          {security.ticker ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <Tag className="w-3 h-3 text-blue-500" />
              <span>NSE: {security.ticker}</span>
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200 italic">
              NSE Ticker: Unlisted
            </span>
          )}

          {/* Sector & Industry */}
          {security.sector ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <Briefcase className="w-3 h-3 text-slate-400" />
              <span>Sector: {security.sector}</span>
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-400 border border-slate-200 italic">
              Sector: Unspecified
            </span>
          )}

          {security.industry ? (
            <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              Industry: {security.industry}
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-400 border border-slate-200 italic">
              Industry: Not disclosed
            </span>
          )}

          {security.marketCapCategory && (
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {security.marketCapCategory}
            </span>
          )}

          {/* Source Provenance */}
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldCheck className="w-3 h-3 text-purple-500" />
            <span>Official AMC Monthly Disclosures</span>
          </span>
        </div>

        {/* Security Title & ISIN */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {security.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
            Statutory ISIN: <span className="font-mono text-slate-800 font-semibold">{security.isin}</span>
            {security.maturityDate && (
              <span className="ml-2 inline-flex items-center space-x-1 text-slate-600">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>Maturity: <strong className="font-mono">{formatDisplayDate(security.maturityDate)}</strong></span>
              </span>
            )}
          </p>
        </div>

        {/* 4 Clean Aggregated Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          {/* Card 1: DISTINCT FUND FAMILIES */}
          <div className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                DISTINCT FUND FAMILIES
              </span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex items-baseline space-x-1.5 mt-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
                {distinctFamilyCount}
              </span>
              <span className="text-xs text-slate-500 font-medium">Families</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Deduplicated underlying fund portfolios
            </p>
          </div>

          {/* Card 2: TOTAL INDIVIDUAL SCHEMES */}
          <div className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                INDIVIDUAL SCHEMES / PLANS
              </span>
              <Layers className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="flex items-baseline space-x-1.5 mt-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 font-mono tracking-tight">
                {formatQuantity(individualSchemeCount)}
              </span>
              <span className="text-xs text-slate-500 font-medium">Plans</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Direct & Regular companion scheme filings
            </p>
          </div>

          {/* Card 3: COMBINED ALL-PERIOD HOLDING VALUE */}
          <div className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-4 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  COMBINED VALUE (ALL-PERIOD)
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
              <div className="flex flex-wrap items-baseline gap-1 mt-2.5">
                <span className="text-xl xl:text-2xl font-extrabold text-emerald-600 font-mono tracking-tight whitespace-nowrap">
                  {formatCroresFromInr(totalVerifiedHoldingValueInr)}
                </span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-200/80 text-[10.5px] space-y-0.5 font-mono">
              <div className="flex justify-between gap-2 text-slate-600">
                <span>Current 2026 Value:</span>
                <strong className="text-emerald-700 font-bold whitespace-nowrap">
                  {formatCroresFromInr(periodStats.currentValueInr)}
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-slate-600">
                <span>Historical Baseline:</span>
                <strong className="text-amber-700 font-bold whitespace-nowrap">
                  {formatCroresFromInr(periodStats.historicalValueInr)}
                </strong>
              </div>
            </div>
          </div>

          {/* Card 4: TOTAL QUANTITY / SHARES */}
          <div className="bg-slate-50/80 rounded-xl border border-slate-200/90 p-4 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                TOTAL SHARES / UNITS HELD
              </span>
              <Coins className="w-4 h-4 text-purple-600 shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 mt-2.5">
              <span className="text-xl xl:text-2xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                {summary?.totalQuantity !== null && summary?.totalQuantity !== undefined
                  ? formatQuantity(summary.totalQuantity)
                  : 'Not disclosed'}
              </span>
              {summary?.totalQuantity !== null && summary?.totalQuantity !== undefined && (
                <span className="text-xs text-slate-500 font-medium">Units</span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Aggregate quantity disclosed by holding funds
            </p>
          </div>
        </div>
      </div>

      {/* Multi-Period Valuation Audit Banner */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-blue-900 font-mono uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] tracking-wide">
            MULTI-PERIOD AUDIT LEDGER
          </span>
          <span className="text-slate-600 font-medium">
            Combined all-period value:{' '}
            <strong className="text-slate-900 font-mono font-bold">
              {formatCroresFromInr(totalVerifiedHoldingValueInr)}
            </strong>{' '}
            (All-period deduplicated across {distinctFamilyCount}{' '}
            {distinctFamilyCount === 1 ? 'family' : 'families'})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-slate-700">
          <span className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded border border-emerald-200 font-mono text-[11px]">
            <span>Current 2026 Value:</span>
            <strong className="font-bold text-emerald-900">
              {formatCroresFromInr(periodStats.currentValueInr)}
            </strong>
            <span className="text-emerald-600">({periodStats.currentSchemes} schemes)</span>
          </span>
          <span className="inline-flex items-center space-x-1.5 bg-amber-50 text-amber-800 px-2.5 py-1 rounded border border-amber-200 font-mono text-[11px]">
            <span>Historical Baseline:</span>
            <strong className="font-bold text-amber-900">
              {formatCroresFromInr(periodStats.historicalValueInr)}
            </strong>
            <span className="text-amber-600">({periodStats.historicalSchemes} schemes)</span>
          </span>
        </div>
      </div>

      {/* Clean Holdings Table (Grouped by Fund Family with Expandable Variants) */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Mutual Funds Ownership Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified statutory portfolio filings across mutual fund families (latest official disclosure per scheme). Click any fund family to expand individual plan variants.
            </p>
          </div>

          {/* Filter within holding funds */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={fundSearch}
              onChange={(e) => setFundSearch(e.target.value)}
              placeholder="Filter holding funds..."
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-white"
            />
            <span className="text-xs font-mono font-semibold text-slate-500 whitespace-nowrap">
              {filteredFamilies.length} / {fundFamilies.length} Families
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[850px]" aria-label="Mutual funds ownership distribution table">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                <th scope="col" className="w-10 py-3 pl-4 pr-1 text-center"></th>
                <th
                  scope="col"
                  onClick={() => toggleSort('name')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 select-none"
                >
                  <div className="flex items-center space-x-1">
                    <span>FUND FAMILY</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th scope="col" className="py-3 px-4 min-w-[160px]">AMC</th>
                <th scope="col" className="py-3 px-3 text-center min-w-[140px]">INDIVIDUAL PLANS</th>
                <th
                  scope="col"
                  onClick={() => toggleSort('weight')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-slate-900 select-none min-w-[120px]"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>PORTFOLIO WEIGHT</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => toggleSort('value')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-slate-900 select-none min-w-[140px]"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>MARKET VALUE</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th scope="col" className="py-3 px-3 text-center min-w-[120px]">REPORTING DATE</th>
                <th scope="col" className="py-3 px-4 text-right min-w-[90px]">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredFamilies.map((fam) => {
                const isExpanded = expandedFamilies.has(fam.familyKey);
                const primaryVariant =
                  fam.variants.find(
                    (v) =>
                      v.planType?.toLowerCase() === 'direct' &&
                      v.optionType?.toLowerCase().includes('growth')
                  ) ||
                  fam.variants.find((v) => v.planType?.toLowerCase() === 'direct') ||
                  fam.variants[0] ||
                  {};
                const hasDirect = fam.variants.some((v) => v.planType?.toLowerCase() === 'direct');
                const hasRegular = fam.variants.some((v) => v.planType?.toLowerCase() === 'regular');

                return (
                  <React.Fragment key={fam.familyKey}>
                    <tr className={`hover:bg-slate-50/70 transition-colors group ${isExpanded ? 'bg-blue-50/20' : ''}`}>
                      {/* Expand Chevron */}
                      <td className="py-3.5 pl-4 pr-1 text-center">
                        {fam.variants.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => toggleFamilyExpand(fam.familyKey)}
                            className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-100 transition"
                            title={`${isExpanded ? 'Collapse' : 'Expand'} ${fam.variants.length} plan variants`}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-blue-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <span className="w-4 h-4 inline-block text-slate-300">•</span>
                        )}
                      </td>

                      {/* Fund Family Name */}
                      <td className="py-3.5 px-4 max-w-sm">
                        <Link
                          to={`/funds/${primaryVariant.schemeCode || primaryVariant.fundId}`}
                          className="font-bold text-slate-900 group-hover:text-blue-600 transition block text-sm"
                        >
                          {fam.schemeName}
                        </Link>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {fam.category}
                        </span>
                      </td>

                      {/* AMC */}
                      <td className="py-3.5 px-4 text-slate-600 text-xs font-medium">
                        {fam.amc?.name || '—'}
                      </td>

                      {/* Individual Plans Summary */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex flex-wrap items-center justify-center gap-1">
                            {hasDirect && (
                              <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-slate-900 text-white">
                                Direct
                              </span>
                            )}
                            {hasRegular && (
                              <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                Regular
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFamilyExpand(fam.familyKey)}
                            className="text-[10px] font-mono text-blue-600 hover:underline"
                          >
                            {fam.variants.length} {fam.variants.length === 1 ? 'Plan' : 'Plans'}
                          </button>
                        </div>
                      </td>

                      {/* Portfolio Weight */}
                      <td className="py-3.5 px-4 text-right font-mono">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                          {formatPercentage(fam.maxPercentageOfNav)}
                        </span>
                      </td>

                      {/* Market Value */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatCroresFromInr(fam.maxMarketValueInInr)}
                      </td>

                      {/* Reporting Date */}
                      <td className="py-3.5 px-3 text-center font-mono text-slate-500">
                        <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[11px]">
                          {fam.portfolioMonth ? formatDisplayDate(fam.portfolioMonth) : 'Unavailable'}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/funds/${primaryVariant.schemeCode || primaryVariant.fundId}`}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-semibold text-xs transition shadow-2xs"
                        >
                          <span>Fund</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>

                    {/* Expandable Individual Plan Variants Sub-Table */}
                    {isExpanded && (
                      <tr className="bg-slate-50/70 border-b border-slate-200">
                        <td colSpan={8} className="py-3 px-6 pl-12">
                          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                              <div className="flex items-center space-x-2">
                                <Layers className="w-4 h-4 text-blue-600" />
                                <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
                                  All Registered Schemes Holding {security.name} in {fam.schemeName}
                                </h4>
                              </div>
                              <span className="text-[11px] font-mono text-slate-500 font-medium">
                                {fam.variants.length} Registered AMFI Schemes
                              </span>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                  <tr className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                    <th className="py-2 px-3">PLAN & OPTION</th>
                                    <th className="py-2 px-3">AMFI CODE</th>
                                    <th className="py-2 px-3">ISIN</th>
                                    <th className="py-2 px-3 text-right">SHARES HELD</th>
                                    <th className="py-2 px-3 text-right">MARKET VALUE</th>
                                    <th className="py-2 px-3 text-right">WEIGHT</th>
                                    <th className="py-2 px-3 text-right">ACTION</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {fam.variants.map((v) => (
                                    <tr key={v.holdingId || v.fundId} className="hover:bg-slate-50 transition-colors">
                                      <td className="py-2 px-3 font-semibold text-slate-800 flex items-center space-x-1.5">
                                        <PlanBadge plan={v.planType} />
                                        <OptionBadge option={v.optionType} />
                                      </td>
                                      <td className="py-2 px-3 font-mono font-bold text-slate-900">
                                        {v.schemeCode}
                                      </td>
                                      <td className="py-2 px-3 font-mono text-slate-500">
                                        {v.isin || '—'}
                                      </td>
                                      <td className="py-2 px-3 text-right font-mono text-slate-700">
                                        {formatQuantity(v.quantity)}
                                      </td>
                                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                        {formatCroresFromInr(v.marketValueInInr)}
                                      </td>
                                      <td className="py-2 px-3 text-right font-mono">
                                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                                          {formatPercentage(v.percentageOfNav)}
                                        </span>
                                      </td>
                                      <td className="py-2 px-3 text-right">
                                        <Link
                                          to={`/funds/${v.schemeCode || v.fundId}`}
                                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] transition"
                                        >
                                          <span>Inspect</span>
                                          <ArrowUpRight className="w-3 h-3" />
                                        </Link>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
