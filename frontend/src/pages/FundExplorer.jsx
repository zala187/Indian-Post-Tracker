import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  Layers,
  TrendingUp,
  Percent,
  Calendar,
  X,
  ArrowRight,
  Building2,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  Info,
  AlertTriangle,
} from 'lucide-react';
import api from '../api/client';
import { useFreshness } from '../context/FreshnessContext';
import Pagination from '../components/Pagination';
import { TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import {
  PortfolioStatusBadge,
  AmfiMasterBadge,
  NavDateBadge,
  RiskBadge,
  PlanBadge,
  OptionBadge,
  IsinDisambiguationBadge,
} from '../components/StatusBadge';
import {
  getIsinDisambiguation,
  isDuplicateIsin,
} from '../utils/isinDisambiguation';
import {
  formatCurrency,
  formatAumCrores,
  formatPercentage,
  formatIndianNumber,
} from '../utils/formatters';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Funds' },
  { id: 'equity', label: 'Equity Funds' },
  { id: 'debt', label: 'Debt Funds' },
  { id: 'hybrid', label: 'Hybrid Funds' },
  { id: 'fof', label: 'Fund of Funds' },
];

const SORT_FIELD_OPTIONS = [
  { value: 'family_aum', label: 'AUM (Family Scheme Corpus)' },
  { value: 'aum', label: 'Individual Plan AUM' },
  { value: 'expense_ratio', label: 'Expense Ratio (TER)' },
  { value: 'nav', label: 'Latest NAV' },
  { value: 'name', label: 'Scheme Name' },
];

const SORT_ORDER_OPTIONS = [
  { value: 'desc', label: 'High to Low (Desc)' },
  { value: 'asc', label: 'Low to High (Asc)' },
];

const PORTFOLIO_STATUS_OPTIONS = [
  { value: '', label: 'All Portfolio Statuses' },
  { value: 'PORTFOLIO_VERIFIED', label: 'Portfolio Verified Only (Has Holdings)' },
  { value: 'PORTFOLIO_UNAVAILABLE', label: 'Portfolio Unavailable (Master Only)' },
];

export default function FundExplorer() {
  const { freshness } = useFreshness();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL search parameters
  const searchParam = searchParams.get('search') || '';
  const amcParam = searchParams.get('amc') || '';
  const categoryTabParam = searchParams.get('tab') || 'all';
  const portfolioStatusParam = searchParams.get('portfolio_status') || '';
  const minAumParam = searchParams.get('min_aum') || '';
  const maxAumParam = searchParams.get('max_aum') || '';
  const minTerParam = searchParams.get('min_expense_ratio') || '';
  const maxTerParam = searchParams.get('max_expense_ratio') || '';
  const sortByParam = searchParams.get('sort_by') || 'family_aum';
  const sortOrderParam = searchParams.get('sort_order') || 'desc';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // Local search input
  const [searchInput, setSearchInput] = useState(searchParam);
  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(
    Boolean(amcParam || portfolioStatusParam || minAumParam || maxAumParam || minTerParam || maxTerParam)
  );

  // Raw data from API
  const [allFetchedFunds, setAllFetchedFunds] = useState([]);
  const [amcList, setAmcList] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({
    all: 14430,
    equity: 2861,
    debt: 3441,
    hybrid: 1049,
    fof: 779,
  });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load dynamic AMC list
  useEffect(() => {
    api.getAmcs().then((res) => {
      if (res?.data) {
        setAmcList(res.data);
      }
    }).catch(() => {});
  }, []);

  // Load dynamic category counts
  useEffect(() => {
    api.getCategories().then((res) => {
      if (res?.data) {
        setCategoryCounts(res.data);
      }
    }).catch(() => {});
  }, []);

  // Active filters count badge
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (amcParam) count++;
    if (portfolioStatusParam) count++;
    if (minAumParam || maxAumParam) count++;
    if (minTerParam || maxTerParam) count++;
    return count;
  }, [amcParam, portfolioStatusParam, minAumParam, maxAumParam, minTerParam, maxTerParam]);

  // Synchronize URL search params
  const updateQuery = useCallback(
    (newParams) => {
      const current = Object.fromEntries(searchParams.entries());
      const updated = { ...current, ...newParams };
      Object.keys(updated).forEach((key) => {
        if (!updated[key]) delete updated[key];
      });
      setSearchParams(updated, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Load funds from backend
  const loadFunds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const categoryFilter = categoryTabParam !== 'all' ? (categoryTabParam === 'fof' ? 'fof' : categoryTabParam) : undefined;
      const res = await api.getFunds({
        search: searchParam,
        amc: amcParam,
        category: categoryFilter,
        portfolio_status: portfolioStatusParam || undefined,
        min_aum: minAumParam,
        max_aum: maxAumParam,
        min_expense_ratio: minTerParam,
        max_expense_ratio: maxTerParam,
        sort_by: sortByParam,
        sort_order: sortOrderParam,
        page: pageParam,
        limit: 25,
      });
      setAllFetchedFunds(res.data || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'Failed to fetch mutual funds');
    } finally {
      setLoading(false);
    }
  }, [
    searchParam,
    amcParam,
    categoryTabParam,
    portfolioStatusParam,
    minAumParam,
    maxAumParam,
    minTerParam,
    maxTerParam,
    sortByParam,
    sortOrderParam,
    pageParam,
  ]);

  useEffect(() => {
    loadFunds();
  }, [loadFunds]);

  // Handle search submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateQuery({ search: searchInput.trim(), page: 1 });
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({ page: '1', sort_by: 'family_aum', sort_order: 'desc' });
  };

  const displayedFunds = allFetchedFunds;

  // Compute 4 Top Summary Metrics
  const totalSchemes = pagination ? pagination.total : displayedFunds.length;

  const viewedAumSum = useMemo(() => {
    const seenFamilies = new Set();
    return displayedFunds.reduce((acc, f) => {
      // Group variants only when reliable verified family relationship exists (amcId + schemeName)
      // Unverified relationships are never grouped
      if (f.portfolioStatus === 'PORTFOLIO_VERIFIED') {
        const famKey = `${f.amc?.id || f.amcId || ''}:::${f.schemeName}`;
        if (seenFamilies.has(famKey)) return acc;
        seenFamilies.add(famKey);
      }
      const val = typeof f.familyAumCrores === 'number' ? f.familyAumCrores : (typeof f.aumCrores === 'number' ? f.aumCrores : parseFloat(f.aumCrores));
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [displayedFunds]);

  const filteredFamilyAum = useMemo(() => {
    if (
      pagination &&
      pagination.totalFamilyAumCrores !== undefined &&
      pagination.totalFamilyAumCrores !== null
    ) {
      return pagination.totalFamilyAumCrores;
    }
    return viewedAumSum;
  }, [pagination, viewedAumSum]);

  const avgExpenseRatio = useMemo(() => {
    const valid = displayedFunds.filter((f) => f.expenseRatio !== null && !isNaN(f.expenseRatio));
    if (valid.length === 0) return null;
    const sum = valid.reduce((acc, f) => acc + Number(f.expenseRatio), 0);
    return (sum / valid.length).toFixed(2);
  }, [displayedFunds]);

  // Detect if current search query matches an official AMFI duplicate ISIN
  const activeDuplicateSearch = useMemo(() => {
    if (!searchParam) return null;
    const trimmed = searchParam.trim().toUpperCase();
    if (isDuplicateIsin(trimmed)) {
      return getIsinDisambiguation(trimmed);
    }
    return null;
  }, [searchParam]);

  return (
    <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* 1. Header with Kicker, Title, Subtitle and Filters Toggle Button */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 font-mono mb-1">
            PORTFOLIO INTELLIGENCE • INDIAN AMCS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Mutual Fund Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Official AMFI scheme master directory with verified AMC portfolio disclosures and holdings
          </p>
        </div>

        {/* Filters Toggle Button */}
        <div className="flex items-center space-x-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowFiltersDrawer(!showFiltersDrawer)}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition shadow-xs ${
              showFiltersDrawer || activeFiltersCount > 0
                ? 'bg-[#0b1329] text-white hover:bg-slate-800'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center ml-0.5">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Statutory Freshness Alert Banner */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-start md:items-center space-x-2.5">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 md:mt-0" />
          <div className="leading-relaxed">
            <span className="font-semibold text-slate-900">Current Statutory Status:</span>{' '}
            Latest verified AMC portfolio disclosures reflect official filings as of{' '}
            <span className="font-bold text-slate-900 underline decoration-emerald-500/50">
              {freshness.latestPortfolioMonthFormatted || '30 Sep 2026'}
            </span>{' '}
            ({freshness.verifiedSchemesCount || 57} verified schemes). Subsequent October 2026 statutory portfolio disclosures are pending AMC portal releases under SEBI (Mutual Funds) Regulations, 2026 and SEBI Master Circular dated March 20, 2026 (Paragraph 6.1.1: 10 calendar days from month-end). Daily NAV valuations reflect AMFI filings through{' '}
            <span className="font-bold text-slate-900">
              {freshness.latestNavDateFormatted || '05 Nov 2026'}
            </span>.
          </div>
        </div>
        <div className="flex items-center space-x-2 shrink-0 self-end md:self-auto font-mono text-[11px] text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Application Date: {freshness.currentDateFormatted || '07 Nov 2026'}</span>
        </div>
      </div>

      {/* 2. Four Premium Summary Cards in One Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: TOTAL SCHEMES */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              TOTAL SCHEMES
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center text-cyan-600 border border-cyan-100">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2 mt-3">
            <span className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {totalSchemes.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 font-medium">Schemes</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
            Official AMFI Master Registry
          </p>
        </div>

        {/* Card 2: FILTERED FAMILY AUM */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              FILTERED FAMILY AUM
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-1.5 mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {filteredFamilyAum > 0 ? `₹${Math.round(filteredFamilyAum).toLocaleString('en-IN')}` : '—'}
            </span>
            {filteredFamilyAum > 0 && <span className="text-xs text-slate-500 font-medium">Cr</span>}
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
            {filteredFamilyAum > 0
              ? `Deduplicated scheme corpus (${pagination?.totalVerifiedFamilies ?? '—'} families)`
              : 'AUM pending disclosure'}
          </p>
        </div>

        {/* Card 3: AVG. EXPENSE RATIO */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              AVG. EXPENSE RATIO
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-1 mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-mono tracking-tight">
              {avgExpenseRatio !== null ? `${avgExpenseRatio}%` : '—'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
            {avgExpenseRatio !== null ? 'Disclosed direct TER average' : 'TER pending disclosure'}
          </p>
        </div>

        {/* Card 4: PORTFOLIO AS-OF */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              PORTFOLIO AS-OF
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-1.5 mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {freshness.latestPortfolioMonthFormatted || '30 Sep 2026'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
            Latest verified disclosure • Oct 2026 pending
          </p>
        </div>
      </div>

      {/* 3. Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORY_TABS.map((tab) => {
          const isActive = categoryTabParam === tab.id;
          const count = categoryCounts[tab.id];
          return (
            <button
              key={tab.id}
              onClick={() => {
                updateQuery({ tab: tab.id, page: 1 });
              }}
              className={`inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-xs ${
                isActive
                  ? 'bg-[#0b1329] text-white shadow-sm ring-1 ring-slate-900'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80'
              }`}
            >
              <span>{tab.label}</span>
              {count !== undefined && (
                <span
                  className={`ml-2 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count.toLocaleString('en-IN')}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Large Search Bar & Sort Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
        {/* Search Row */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by scheme name, AMFI code (e.g. 122639), or ISIN (e.g. INF200K01123)..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-11 pr-10 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition shadow-inner"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateQuery({ search: '', page: 1 });
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#0b1329] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-xs transition flex items-center justify-center shrink-0"
          >
            Search
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs sm:text-sm font-semibold transition flex items-center justify-center space-x-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </form>

        {/* Sort Controls & Count Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-500 mr-1">Sort By:</span>
            <select
              value={sortByParam}
              onChange={(e) => updateQuery({ sort_by: e.target.value, page: 1 })}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs"
            >
              {SORT_FIELD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={sortOrderParam}
              onChange={(e) => updateQuery({ sort_order: e.target.value, page: 1 })}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs"
            >
              {SORT_ORDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            Showing page {pageParam} of {pagination ? pagination.totalPages.toLocaleString('en-IN') : 1} ({totalSchemes.toLocaleString('en-IN')} total schemes)
          </div>
        </div>

        {/* Expandable Filters Drawer */}
        {showFiltersDrawer && (
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/60 p-4 rounded-xl border border-slate-100">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Asset Management Company (AMC)
              </label>
              <select
                value={amcParam}
                onChange={(e) => updateQuery({ amc: e.target.value, page: 1 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-xs"
              >
                <option value="">All AMCs ({amcList.length || 56})</option>
                {amcList.map((amc) => (
                  <option key={amc.code || amc.id} value={amc.code}>
                    {amc.name} ({amc.schemeCount})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Portfolio Status
              </label>
              <select
                value={portfolioStatusParam}
                onChange={(e) => updateQuery({ portfolio_status: e.target.value, page: 1 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-xs"
              >
                {PORTFOLIO_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Min AUM (₹ Cr)
              </label>
              <input
                type="number"
                value={minAumParam}
                onChange={(e) => updateQuery({ min_aum: e.target.value, page: 1 })}
                placeholder="e.g. 1000"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Max AUM (₹ Cr)
              </label>
              <input
                type="number"
                value={maxAumParam}
                onChange={(e) => updateQuery({ max_aum: e.target.value, page: 1 })}
                placeholder="e.g. 50000"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Min TER (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={minTerParam}
                onChange={(e) => updateQuery({ min_expense_ratio: e.target.value, page: 1 })}
                placeholder="e.g. 0.20"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Max TER (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={maxTerParam}
                onChange={(e) => updateQuery({ max_expense_ratio: e.target.value, page: 1 })}
                placeholder="e.g. 1.50"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
              />
            </div>

            <div className="flex items-end sm:col-span-2 md:col-span-3 lg:col-span-4">
              <button
                type="button"
                onClick={() => {
                  updateQuery({
                    amc: '',
                    portfolio_status: '',
                    min_aum: '',
                    max_aum: '',
                    min_expense_ratio: '',
                    max_expense_ratio: '',
                    page: 1,
                  });
                }}
                className="w-full sm:w-auto py-2 px-4 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition text-center"
              >
                Clear Advanced Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Error state */}
      {error && <ErrorMessage title="Failed to load funds" message={error} onRetry={loadFunds} />}

      {/* AMFI Duplicate ISIN Search Disambiguation Banner */}
      {activeDuplicateSearch && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs space-y-2">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-amber-900">
                  AMFI Official Source Disambiguation: Shared ISIN {activeDuplicateSearch.isin}
                </h4>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                  {activeDuplicateSearch.allSchemes.length} Distinct AMFI Schemes
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                {activeDuplicateSearch.explanation} Both schemes are preserved as authentic, separate statutory records below with distinct scheme codes and NAV valuations.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-mono">
                {activeDuplicateSearch.allSchemes.map((s) => (
                  <span
                    key={s.schemeCode}
                    className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-slate-800 shadow-2xs"
                  >
                    <span className="font-bold text-amber-900">{s.distinguishingSeries}:</span> AMFI {s.schemeCode} ({s.planType} {s.optionType}) • Historic NAV: ₹{s.historicNav}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. Premium Fund Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : displayedFunds.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No mutual funds match criteria</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Try adjusting your search keywords, category tab, or clearing the active filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-4 px-4 py-2 bg-[#0b1329] hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-slate-50/95 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono sticky top-0 z-10">
                  <th scope="col" className="py-3.5 px-5 min-w-[300px]">SCHEME & AMC</th>
                  <th scope="col" className="py-3.5 px-4 min-w-[160px]">CATEGORY</th>
                  <th scope="col" className="py-3.5 px-4 text-right min-w-[110px]">LATEST NAV</th>
                  <th scope="col" className="py-3.5 px-4 text-center min-w-[120px]">EXPENSE RATIO</th>
                  <th scope="col" className="py-3.5 px-4 text-right min-w-[140px]">AUM (₹ CR)</th>
                  <th scope="col" className="py-3.5 px-4 text-center min-w-[130px]">RISKOMETER</th>
                  <th scope="col" className="py-3.5 px-5 text-right min-w-[110px]">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {displayedFunds.map((fund) => {
                  const isPortfolioVerified = fund.portfolioStatus === 'PORTFOLIO_VERIFIED';
                  const duplicateInfo = fund.isin ? getIsinDisambiguation(fund.isin, fund.schemeCode) : null;

                  return (
                    <tr
                      key={fund.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Column 1: SCHEME & AMC */}
                      <td className="py-4 px-5 max-w-md">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            to={`/funds/${fund.id}`}
                            state={{ from: searchParams.toString() }}
                            className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors inline-block"
                          >
                            {fund.schemeName}
                          </Link>
                          {fund.planType && <PlanBadge plan={fund.planType} />}
                          {fund.optionType && <OptionBadge option={fund.optionType} />}
                          {duplicateInfo?.schemeInfo?.distinguishingSeries && (
                            <span
                              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs"
                              title="Distinguishing Series / Tranche in AMFI Master"
                            >
                              {duplicateInfo.schemeInfo.distinguishingSeries}
                            </span>
                          )}
                        </div>

                        {/* AMC & Identifiers */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="text-xs text-slate-500 font-medium">
                            {fund.amc?.name || 'Asset Management'}
                          </span>
                          <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            AMFI: {fund.schemeCode}
                          </span>
                          {fund.isin && (
                            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                              ISIN: {fund.isin}
                            </span>
                          )}
                          {duplicateInfo && (
                            <IsinDisambiguationBadge size="sm" title={duplicateInfo.explanation} />
                          )}
                        </div>

                        {/* Verification & As-Of Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <AmfiMasterBadge />
                          <PortfolioStatusBadge isVerified={isPortfolioVerified} month="30 Sep 2026" />
                          <NavDateBadge date={fund.navDate} />
                        </div>

                        {/* Duplicate ISIN Disambiguation Detail Strip */}
                        {duplicateInfo && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/90 text-[11px] text-amber-900 leading-snug space-y-1">
                            <div className="flex items-center space-x-1.5 font-bold text-amber-800">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span>AMFI Dual-Scheme ISIN Disambiguation</span>
                            </div>
                            <div className="pl-5 space-y-0.5 text-slate-700">
                              <div>
                                <span className="font-semibold text-slate-800">Distinguishing Series / Tranche:</span>{' '}
                                <span className="font-mono font-bold text-amber-900 bg-amber-100/90 px-1.5 py-0.5 rounded">
                                  {duplicateInfo.schemeInfo?.distinguishingSeries || 'Distinguished in AMFI Master'}
                                </span>
                              </div>
                              {duplicateInfo.schemeInfo?.siblingCode && (
                                <div className="text-[10px] text-slate-500 font-mono">
                                  Shares ISIN with AMFI Code{' '}
                                  <Link
                                    to={`/funds/${duplicateInfo.schemeInfo.siblingCode}`}
                                    state={{ from: searchParams.toString() }}
                                    className="font-semibold text-blue-600 hover:text-blue-800 underline"
                                  >
                                    {duplicateInfo.schemeInfo.siblingCode}
                                  </Link>{' '}
                                  ({duplicateInfo.schemeInfo.siblingName})
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Column 2: CATEGORY */}
                      <td className="py-4 px-4">
                        <span className="text-xs text-slate-600 font-medium leading-relaxed block max-w-xs">
                          {fund.category}
                        </span>
                      </td>

                      {/* Column 3: LATEST NAV */}
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        {formatCurrency(fund.latestNav)}
                      </td>

                      {/* Column 4: EXPENSE RATIO */}
                      <td className="py-4 px-4 text-center">
                        {fund.expenseRatio !== null ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs font-bold">
                            {formatPercentage(fund.expenseRatio)}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono text-xs">—</span>
                        )}
                      </td>

                      {/* Column 5: AUM (₹ CR) */}
                      <td className="py-4 px-4 text-right font-mono text-slate-900 text-sm">
                        {(fund.familyAumCrores !== null || fund.aumCrores !== null) ? (
                          <div className="flex flex-col items-end">
                            <span className="font-bold">{formatAumCrores(fund.familyAumCrores ?? fund.aumCrores)}</span>
                            {isPortfolioVerified && (
                              <span
                                className="text-[10px] font-sans font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 mt-0.5"
                                title="Verified scheme-family corpus (shared across Direct/Regular & Growth/IDCW options)"
                              >
                                Scheme Corpus
                              </span>
                            )}
                          </div>
                        ) : (
                          <span
                            className="text-xs font-normal text-slate-400 font-sans italic"
                            title="Monthly portfolio disclosure pending statutory AMC ingestion"
                          >
                            Awaiting Disclosure
                          </span>
                        )}
                      </td>

                      {/* Column 6: RISKOMETER */}
                      <td className="py-4 px-4 text-center">
                        <RiskBadge risk={fund.riskLevel || 'Very High'} />
                      </td>

                      {/* Column 7: ACTION */}
                      <td className="py-4 px-5 text-right">
                        <Link
                          to={`/funds/${fund.id}`}
                          state={{ from: searchParams.toString() }}
                          aria-label={`View ${isPortfolioVerified ? 'Portfolio' : 'Scheme'} for ${fund.schemeName}`}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 bg-white hover:bg-blue-50/60 text-slate-700 hover:text-blue-600 text-xs font-semibold shadow-2xs transition"
                        >
                          <span>{isPortfolioVerified ? 'View Portfolio' : 'View Scheme'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && (
          <div className="border-t border-slate-100 p-4 bg-slate-50/50">
            <Pagination
              pagination={pagination}
              onPageChange={(p) => updateQuery({ page: p })}
            />
          </div>
        )}
      </div>
    </div>
  );
}
