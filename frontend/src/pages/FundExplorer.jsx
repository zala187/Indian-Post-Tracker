import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowUpDown,
  Building2,
  TrendingUp,
  Percent,
  CheckCircle2,
  AlertCircle,
  Coins,
  Layers,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Calendar,
  RotateCcw,
  ExternalLink,
  SlidersHorizontal,
  X,
  PieChart,
  HelpCircle,
} from 'lucide-react';
import api from '../api/client';
import { CardSkeleton, TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import {
  PortfolioStatusBadge,
  AmfiMasterBadge,
  NavDateBadge,
  RiskBadge,
  PlanBadge,
  OptionBadge,
} from '../components/StatusBadge';
import {
  formatCurrency,
  formatAumCrores,
  formatPercentage,
  formatDisplayDate,
} from '../utils/formatters';
import { useFreshness } from '../context/FreshnessContext';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Categories' },
  { id: 'Equity', label: 'Equity Funds' },
  { id: 'Debt', label: 'Debt Funds' },
  { id: 'Hybrid', label: 'Hybrid Funds' },
  { id: 'fof', label: 'Fund of Funds' },
];

const SORT_FIELD_OPTIONS = [
  { value: 'family_aum', label: 'Family AUM (Corpus)' },
  { value: 'name', label: 'Scheme Name' },
  { value: 'expense_ratio', label: 'Expense Ratio (TER)' },
  { value: 'nav', label: 'Latest NAV' },
];

const PORTFOLIO_STATUS_OPTIONS = [
  { value: '', label: 'All Portfolio Statuses' },
  { value: 'CURRENT_PERIOD_VERIFIED', label: 'Current 2026 Verified' },
  { value: 'HISTORICAL_DISCLOSURE_ONLY', label: 'Historical Baseline Only' },
  { value: 'PORTFOLIO_VERIFIED', label: 'All Filings (Current + Hist)' },
  { value: 'PORTFOLIO_UNAVAILABLE', label: 'Portfolio Unavailable' },
];

export default function FundExplorer() {
  const { freshness } = useFreshness();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL parameters
  const searchParam = searchParams.get('search') || '';
  const amcParam = searchParams.get('amc') || '';
  const categoryTabParam = searchParams.get('tab') || 'all';
  const planTypeParam = searchParams.get('plan') || 'all'; // 'all', 'Direct', 'Regular'
  const optionTypeParam = searchParams.get('option') || 'all'; // 'all', 'Growth', 'IDCW'
  const portfolioStatusParam = searchParams.get('portfolio_status') || '';
  const minAumParam = searchParams.get('min_aum') || '';
  const maxAumParam = searchParams.get('max_aum') || '';
  const minTerParam = searchParams.get('min_expense_ratio') || '';
  const maxTerParam = searchParams.get('max_expense_ratio') || '';
  const sortByParam = searchParams.get('sort_by') || 'family_aum';
  const sortOrderParam = searchParams.get('sort_order') || 'desc';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const groupByParam = searchParams.get('group_by') || 'family'; // 'family' (default) or 'scheme'

  // Local state
  const [searchInput, setSearchInput] = useState(searchParam);
  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

  const [showFiltersDrawer, setShowFiltersDrawer] = useState(
    Boolean(
      amcParam ||
      portfolioStatusParam ||
      planTypeParam !== 'all' ||
      optionTypeParam !== 'all' ||
      minAumParam ||
      maxAumParam ||
      minTerParam ||
      maxTerParam
    )
  );

  const [allFetchedFunds, setAllFetchedFunds] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [amcs, setAmcs] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState(null);
  const [verifiedFamiliesCount, setVerifiedFamiliesCount] = useState(null);
  const [metadataError, setMetadataError] = useState(null);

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

  // Synchronize URL search params
  const updateQuery = useCallback(
    (newParams) => {
      const current = Object.fromEntries(searchParams.entries());
      const updated = { ...current, ...newParams };
      Object.keys(updated).forEach((key) => {
        if (!updated[key] || updated[key] === 'all') delete updated[key];
      });
      setSearchParams(updated, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Load dynamic AMC list, category counts, and verified family count (surface errors cleanly instead of swallowing)
  const loadFilterMetadata = useCallback(async () => {
    setMetadataError(null);
    const errors = [];
    const [amcsResult, catsResult, verifiedResult] = await Promise.allSettled([
      api.getAmcs(),
      api.getCategories(),
      api.getFunds({ group_by: 'family', portfolio_status: 'PORTFOLIO_VERIFIED', limit: 1 }),
    ]);
    if (amcsResult.status === 'fulfilled' && amcsResult.value?.data) {
      setAmcs(amcsResult.value.data);
    } else {
      errors.push('AMC list');
    }
    if (catsResult.status === 'fulfilled' && catsResult.value?.data) {
      setCategoryCounts(catsResult.value.data);
    } else {
      setCategoryCounts(null);
      errors.push('category counts');
    }
    const verifiedCount =
      verifiedResult.status === 'fulfilled'
        ? verifiedResult.value?.pagination?.totalFamilies ?? verifiedResult.value?.pagination?.total
        : undefined;
    if (verifiedCount !== undefined && verifiedCount !== null) {
      setVerifiedFamiliesCount(Number(verifiedCount));
    } else {
      setVerifiedFamiliesCount(null);
      errors.push('verified family count');
    }
    if (errors.length > 0) {
      const summary =
        errors.length === 1
          ? errors[0]
          : `${errors.slice(0, -1).join(', ')} and ${errors[errors.length - 1]}`;
      setMetadataError(`Failed to load ${summary}.`);
    }
  }, []);

  useEffect(() => {
    loadFilterMetadata();
  }, [loadFilterMetadata]);

  const isAumRangeInvalid =
    minAumParam !== '' && maxAumParam !== '' && Number(minAumParam) > Number(maxAumParam);
  const isTerRangeInvalid =
    minTerParam !== '' && maxTerParam !== '' && Number(minTerParam) > Number(maxTerParam);

  // Load funds from backend
  const loadFunds = useCallback(async () => {
    if (isAumRangeInvalid || isTerRangeInvalid) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const categoryFilter = categoryTabParam !== 'all'
        ? (categoryTabParam === 'fof' ? 'fof' : categoryTabParam)
        : undefined;

      const res = await api.getFunds({
        search: searchParam,
        amc: amcParam,
        category: categoryFilter,
        plan_type: planTypeParam !== 'all' ? planTypeParam : undefined,
        option_type: optionTypeParam !== 'all' ? optionTypeParam : undefined,
        portfolio_status: portfolioStatusParam || undefined,
        group_by: groupByParam,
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
    isAumRangeInvalid,
    isTerRangeInvalid,
    searchParam,
    amcParam,
    categoryTabParam,
    planTypeParam,
    optionTypeParam,
    portfolioStatusParam,
    groupByParam,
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
    setSearchParams({ page: '1', sort_by: 'family_aum', sort_order: 'desc', group_by: 'family' });
  };

  // Active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (amcParam) count++;
    if (planTypeParam !== 'all') count++;
    if (optionTypeParam !== 'all') count++;
    if (portfolioStatusParam) count++;
    if (minAumParam || maxAumParam) count++;
    if (minTerParam || maxTerParam) count++;
    return count;
  }, [amcParam, planTypeParam, optionTypeParam, portfolioStatusParam, minAumParam, maxAumParam, minTerParam, maxTerParam]);

  // Backend already filters across the complete fund database by plan_type and option_type
  const displayedFunds = allFetchedFunds;

  // Total summary metrics
  const totalFamiliesDisplay =
    pagination?.totalFamilies !== undefined && pagination?.totalFamilies !== null
      ? pagination.totalFamilies
      : groupByParam === 'family' && pagination?.total !== undefined
      ? pagination.total
      : null;

  const totalSchemesDisplay =
    pagination?.totalSchemes !== undefined && pagination?.totalSchemes !== null
      ? pagination.totalSchemes
      : freshness.totalSchemesCount !== null && freshness.totalSchemesCount !== undefined
      ? freshness.totalSchemesCount
      : groupByParam === 'scheme' && pagination?.total !== undefined
      ? pagination.total
      : null;

  // Formatted Family AUM sum
  const familyAumFormatted = useMemo(() => {
    if (pagination?.totalFamilyAumCrores !== undefined && pagination?.totalFamilyAumCrores !== null) {
      const val = Number(pagination.totalFamilyAumCrores);
      if (val >= 100000) {
        return `₹${(val / 100000).toFixed(2)} Lakh Cr`;
      }
      return `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`;
    }
    return '—';
  }, [pagination]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/90 pb-5">
        <div>
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Mutual Fund Explorer
            </h1>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-200 uppercase font-mono tracking-wider">
              SEBI Statutory Data
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
            Search and analyze mutual fund families, official AMFI scheme masters, expense ratios, NAVs, and underlying holdings.
          </p>
        </div>

        {/* View Mode Toggle: Fund Family Grouping vs Flat AMFI Master */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/90">
            <button
              type="button"
              onClick={() => updateQuery({ group_by: 'family', page: 1 })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                groupByParam === 'family'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>Fund Families ({totalFamiliesDisplay ? totalFamiliesDisplay.toLocaleString('en-IN') : '...'})</span>
            </button>
            <button
              type="button"
              onClick={() => updateQuery({ group_by: 'scheme', page: 1 })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                groupByParam === 'scheme'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              <span>
                All AMFI Variants (
                {totalSchemesDisplay !== null && totalSchemesDisplay !== undefined
                  ? totalSchemesDisplay.toLocaleString('en-IN')
                  : '...'}
                )
              </span>
            </button>
          </div>

          {/* Quick Refresh Button */}
          <button
            onClick={loadFunds}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition border border-slate-200 bg-white"
            title="Refresh mutual fund data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards: Clean Institutional Financial Dashboard Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Fund Families */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              TOTAL FUND FAMILIES
            </span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-1.5 mt-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {totalFamiliesDisplay !== null && totalFamiliesDisplay !== undefined
                ? totalFamiliesDisplay.toLocaleString('en-IN')
                : '—'}
            </span>
            <span className="text-xs text-slate-500 font-medium">Distinct Families</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Unique underlying mutual fund portfolios
          </p>
        </div>

        {/* Metric 2: Total AMFI Schemes */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              TOTAL AMFI SCHEMES
            </span>
            <Building2 className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline space-x-1.5 mt-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {totalSchemesDisplay ? totalSchemesDisplay.toLocaleString('en-IN') : '—'}
            </span>
            <span className="text-xs text-slate-500 font-medium">Registered Variants</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Direct & Regular plans across Growth and IDCW
          </p>
        </div>

        {/* Metric 3: Verified Portfolios (Current 2026 + Historical Segregation) */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              PORTFOLIO COVERAGE
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline space-x-2 mt-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-mono tracking-tight">
              {freshness.verifiedSchemesCount !== null && freshness.verifiedSchemesCount !== undefined
                ? Number(freshness.verifiedSchemesCount).toLocaleString('en-IN')
                : '—'}
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Current Verified
            </span>
          </div>
          <div className="mt-1 flex items-center space-x-1.5 text-xs text-slate-500 font-medium">
            <span>+</span>
            <span className="font-semibold text-amber-600">
              {freshness.historicalSchemesCount !== null && freshness.historicalSchemesCount !== undefined
                ? `${Number(freshness.historicalSchemesCount).toLocaleString('en-IN')} Historical`
                : '— Historical'}
            </span>
            <span className="text-slate-400">
              (
              {freshness.totalVerifiedUniverse !== null && freshness.totalVerifiedUniverse !== undefined
                ? `${Number(freshness.totalVerifiedUniverse).toLocaleString('en-IN')} Combined`
                : '—'}
              )
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {freshness.verifiedSchemesCount !== null && freshness.verifiedSchemesCount !== undefined
              ? `${Number(freshness.verifiedSchemesCount).toLocaleString('en-IN')} current • ${Number(freshness.historicalSchemesCount ?? 0).toLocaleString('en-IN')} historical`
              : 'Statutory AMC disclosures'}
            {verifiedFamiliesCount !== null ? ` • ${verifiedFamiliesCount.toLocaleString('en-IN')} Families` : ''}
          </p>
        </div>

        {/* Metric 4: Family AUM Corpus */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              FAMILY AUM CORPUS
            </span>
            <Coins className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline space-x-1.5 mt-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 font-mono tracking-tight">
              {familyAumFormatted}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Deduplicated underlying corpus across all plans
          </p>
        </div>
      </div>

      {/* 3. Search Bar, AMC Filter & Category Pills */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by fund family, AMFI code (e.g. 122639), ISIN, or AMC house..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateQuery({ search: '', page: 1 });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                ✕
              </button>
            )}
          </form>

          {/* AMC Selector */}
          <div className="w-full md:w-64">
            <select
              value={amcParam}
              onChange={(e) => updateQuery({ amc: e.target.value, page: 1 })}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-medium transition"
            >
              <option value="">All {amcs.length > 0 ? `${amcs.length} ` : ''}Registered AMCs</option>
              {amcs.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name} ({a.schemeCount})
                </option>
              ))}
            </select>
          </div>

          {/* Sort By Field */}
          <div className="flex items-center space-x-2">
            <select
              value={sortByParam}
              onChange={(e) => updateQuery({ sort_by: e.target.value, page: 1 })}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-medium"
            >
              {SORT_FIELD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => updateQuery({ sort_order: sortOrderParam === 'asc' ? 'desc' : 'asc', page: 1 })}
              className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition"
              title={`Switch to ${sortOrderParam === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>

            {/* Filter Drawer Toggle */}
            <button
              type="button"
              onClick={() => setShowFiltersDrawer((prev) => !prev)}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition ${
                showFiltersDrawer || activeFiltersCount > 0
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-mono">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center space-x-1 border-t border-slate-100 pt-3 overflow-x-auto">
          {CATEGORY_TABS.map((tab) => {
            const isActive = categoryTabParam === tab.id;
            const count = categoryCounts
              ? (tab.id === 'all' ? categoryCounts.all : categoryCounts[tab.id.toLowerCase()])
              : null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateQuery({ tab: tab.id, page: 1 })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                {count !== null && count !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count.toLocaleString('en-IN')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 4. Complete Filter Section: Plan, Option, Status, AUM & TER Range */}
        {showFiltersDrawer && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/90 text-xs">
            {/* Direct / Regular Plan Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Plan Type
              </label>
              <select
                value={planTypeParam}
                onChange={(e) => updateQuery({ plan: e.target.value, page: 1 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Plans (Direct & Regular)</option>
                <option value="Direct">Direct Plans Only</option>
                <option value="Regular">Regular Plans Only</option>
              </select>
            </div>

            {/* Growth / IDCW Option Filter */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Option Type
              </label>
              <select
                value={optionTypeParam}
                onChange={(e) => updateQuery({ option: e.target.value, page: 1 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Options (Growth & IDCW)</option>
                <option value="Growth">Growth Option</option>
                <option value="IDCW">IDCW (Dividend) Option</option>
              </select>
            </div>

            {/* Verification Status */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Portfolio Status
              </label>
              <select
                value={portfolioStatusParam}
                onChange={(e) => updateQuery({ portfolio_status: e.target.value, page: 1 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                {PORTFOLIO_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min AUM (₹ Cr) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Min AUM (₹ Cr)
              </label>
              <input
                type="number"
                value={minAumParam}
                onChange={(e) => updateQuery({ min_aum: e.target.value, page: 1 })}
                placeholder="e.g. 500"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Max AUM (₹ Cr) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono">
                Max AUM (₹ Cr)
              </label>
              <input
                type="number"
                value={maxAumParam}
                onChange={(e) => updateQuery({ max_aum: e.target.value, page: 1 })}
                placeholder="e.g. 50000"
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Expense Ratio Range & Reset */}
            <div className="sm:col-span-2 lg:col-span-2 flex flex-col justify-end">
              <div className="flex items-end gap-2">
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono whitespace-nowrap">
                    Min TER (%)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={minTerParam}
                    onChange={(e) => updateQuery({ min_expense_ratio: e.target.value, page: 1 })}
                    placeholder="0.00"
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1 font-mono whitespace-nowrap">
                    Max TER (%)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={maxTerParam}
                    onChange={(e) => updateQuery({ max_expense_ratio: e.target.value, page: 1 })}
                    placeholder="1.25"
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateQuery({
                      amc: '',
                      plan: 'all',
                      option: 'all',
                      portfolio_status: '',
                      min_aum: '',
                      max_aum: '',
                      min_expense_ratio: '',
                      max_expense_ratio: '',
                      page: 1,
                    });
                  }}
                  className="py-1.5 px-3 rounded-lg bg-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-semibold text-xs transition shrink-0"
                  title="Reset all filters"
                >
                  Clear
                </button>
              </div>
              {(isAumRangeInvalid || isTerRangeInvalid) && (
                <p className="text-[10px] text-amber-700 font-mono mt-1">
                  Min value exceeds Max value — adjust range to apply.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 5. Error Banners */}
      {metadataError && (
        <ErrorMessage
          title="Filter metadata unavailable"
          message={metadataError}
          onRetry={loadFilterMetadata}
        />
      )}
      {error && <ErrorMessage title="Failed to load mutual funds" message={error} onRetry={loadFunds} />}

      {/* 6. Main Professional Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <TableSkeleton rows={8} cols={8} />
        ) : displayedFunds.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No mutual funds match criteria</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Try adjusting your search terms, category tabs, or clearing your active filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px] xl:min-w-0">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono sticky top-0 z-10">
                  {groupByParam === 'family' && (
                    <th scope="col" className="w-8 py-3 pl-2.5 pr-1 text-center"></th>
                  )}
                  <th scope="col" className="py-3 px-2.5 min-w-[190px]">
                    {groupByParam === 'family' ? 'FUND FAMILY' : 'SCHEME & AMC'}
                  </th>
                  <th scope="col" className="py-3 px-2.5 max-w-[140px]">AMC</th>
                  <th scope="col" className="py-3 px-2">CATEGORY</th>
                  <th scope="col" className="py-3 px-2.5 text-right whitespace-nowrap">AUM (₹ CR)</th>
                  <th scope="col" className="py-3 px-2 text-center whitespace-nowrap">TER</th>
                  <th scope="col" className="py-3 px-2 text-right whitespace-nowrap">NAV</th>
                  <th scope="col" className="py-3 px-2 text-center whitespace-nowrap">PLANS</th>
                  <th scope="col" className="py-3 px-2 text-center whitespace-nowrap">PORTFOLIO STATUS</th>
                  <th scope="col" className="py-3 px-2.5 text-right whitespace-nowrap">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {displayedFunds.map((fund) => {
                  const isFamily = Boolean(fund.isFamilyGroup && fund.variants);
                  const isExpanded = expandedFamilies.has(fund.familyKey);
                  const isPortfolioVerified = fund.portfolioStatus === 'PORTFOLIO_VERIFIED' || fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY';
                  const variantsToDisplay = fund.filteredVariants || fund.variants || [];

                  // Determine available plans summary
                  const hasDirect = variantsToDisplay.some((v) => v.planType?.toLowerCase() === 'direct') || fund.planType === 'Direct';
                  const hasRegular = variantsToDisplay.some((v) => v.planType?.toLowerCase() === 'regular') || fund.planType === 'Regular';
                  const hasGrowth = variantsToDisplay.some((v) => v.optionType?.toLowerCase().includes('growth')) || fund.optionType === 'Growth';
                  const hasIdcw = variantsToDisplay.some((v) => v.optionType?.toLowerCase().includes('idcw')) || fund.optionType === 'IDCW';

                  return (
                    <React.Fragment key={fund.id || fund.familyKey}>
                      <tr className={`hover:bg-slate-50/70 transition-colors group ${isExpanded ? 'bg-blue-50/20' : ''}`}>
                        {/* Family Expand Chevron */}
                        {groupByParam === 'family' && (
                          <td className="py-3 pl-2.5 pr-1 text-center">
                            {variantsToDisplay.length > 1 ? (
                              <button
                                type="button"
                                onClick={() => toggleFamilyExpand(fund.familyKey)}
                                className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-100 transition"
                                title={`${isExpanded ? 'Collapse' : 'Expand'} ${variantsToDisplay.length} variants`}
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
                        )}

                        {/* Column 1: Fund Family Name */}
                        <td className="py-3 px-2.5 max-w-[230px]">
                          <Link
                            to={`/funds/${fund.id}`}
                            state={{ from: searchParams.toString() }}
                            className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors block text-[13px] leading-snug"
                          >
                            {fund.schemeName}
                          </Link>

                          {/* Flat mode badges or AMFI code */}
                          {!isFamily && (
                            <div className="flex items-center space-x-1.5 mt-1 font-mono text-[10px] text-slate-500">
                              <span>AMFI: {fund.schemeCode}</span>
                              {fund.isin && <span>• ISIN: {fund.isin}</span>}
                            </div>
                          )}
                        </td>

                        {/* Column 2: AMC */}
                        <td className="py-3 px-2.5 text-slate-600 text-[11px] font-medium max-w-[140px]">
                          {fund.amc?.name || 'Asset Management House'}
                        </td>

                        {/* Column 3: Category */}
                        <td className="py-3 px-2 max-w-[130px]">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200 leading-tight">
                            {fund.category}
                          </span>
                        </td>

                        {/* Column 4: AUM (₹ Cr) */}
                        <td className="py-3 px-2.5 text-right font-mono whitespace-nowrap">
                          {fund.familyAumCrores !== null && fund.familyAumCrores !== undefined ? (
                            <span className="font-bold text-slate-900 text-xs">
                              ₹{Number(fund.familyAumCrores).toLocaleString('en-IN', { maximumFractionDigits: 1 })}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Not disclosed</span>
                          )}
                        </td>

                        {/* Column 5: Expense Ratio */}
                        <td className="py-3 px-2 text-center font-mono whitespace-nowrap">
                          {fund.expenseRatio !== null && fund.expenseRatio !== undefined ? (
                            <div>
                              <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-[11px]">
                                {Number(fund.expenseRatio).toFixed(2)}%
                              </span>
                              {isFamily && fund.minExpenseRatio !== null && fund.maxExpenseRatio !== null && fund.minExpenseRatio !== fund.maxExpenseRatio && (
                                <div className="text-[9px] text-slate-400 mt-0.5 font-sans">
                                  {fund.minExpenseRatio}%–{fund.maxExpenseRatio}%
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Not disclosed</span>
                          )}
                        </td>

                        {/* Column 6: NAV */}
                        <td className="py-3 px-2 text-right font-mono whitespace-nowrap">
                          {fund.latestNav !== null && fund.latestNav !== undefined ? (
                            <div>
                              <span className="font-extrabold text-slate-900 text-xs">
                                ₹{Number(fund.latestNav).toFixed(2)}
                              </span>
                              {fund.navDate && (
                                <div className="text-[9px] text-slate-400 font-sans">
                                  {fund.navDate.slice(0, 10)}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Not disclosed</span>
                          )}
                        </td>

                        {/* Column 7: Available Plans */}
                        <td className="py-3 px-2 text-center whitespace-nowrap">
                          {isFamily ? (
                            <div className="flex flex-col items-center gap-1">
                              <div className="flex items-center justify-center gap-1">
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
                                onClick={() => toggleFamilyExpand(fund.familyKey)}
                                className="text-[10px] font-mono text-blue-600 hover:underline"
                              >
                                {variantsToDisplay.length} {variantsToDisplay.length === 1 ? 'Variant' : 'Variants'}
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-center gap-1">
                              {fund.planType && <PlanBadge plan={fund.planType} />}
                              {fund.optionType && <OptionBadge option={fund.optionType} />}
                            </div>
                          )}
                        </td>

                        {/* Column 8: Portfolio Status */}
                        <td className="py-3 px-2 text-center">
                          <PortfolioStatusBadge
                            isVerified={isPortfolioVerified}
                            month={fund.portfolioDate || fund.portfolioMonth || fund.primaryFund?.portfolioDate || null}
                            reportingStatus={
                              fund.reportingMonthStatus ||
                              fund.primaryFund?.reportingMonthStatus ||
                              (fund.isHistoricalOnly ? 'HISTORICAL_DISCLOSURE_ONLY' : fund.portfolioStatus)
                            }
                          />
                        </td>

                        {/* Column 9: Action Link */}
                        <td className="py-3 px-2.5 text-right whitespace-nowrap">
                          <Link
                            to={`/funds/${fund.id}`}
                            state={{ from: searchParams.toString() }}
                            className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-semibold text-[11px] transition shadow-2xs"
                          >
                            <span>Holdings</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>

                      {/* Expandable Section for Fund Family Variants */}
                      {isFamily && isExpanded && (
                        <tr className="bg-slate-50/70 border-b border-slate-200">
                          <td colSpan={10} className="py-3 px-4 lg:pl-10">
                            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-2.5">
                              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                <div className="flex items-center space-x-2">
                                  <Layers className="w-4 h-4 text-blue-600" />
                                  <h4 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
                                    All Plan & Option Variants: {fund.schemeName}
                                  </h4>
                                </div>
                                <span className="text-[11px] font-mono text-slate-500 font-medium">
                                  {variantsToDisplay.length} Registered AMFI Schemes
                                </span>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                  <thead>
                                    <tr className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                      <th className="py-2 px-3">PLAN & OPTION</th>
                                      <th className="py-2 px-3">AMFI CODE</th>
                                      <th className="py-2 px-3">ISIN</th>
                                      <th className="py-2 px-3 text-right">LATEST NAV</th>
                                      <th className="py-2 px-3 text-center">EXPENSE RATIO (TER)</th>
                                      <th className="py-2 px-3 text-right">ACTION</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {variantsToDisplay.map((v) => (
                                      <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center space-x-2">
                                          <PlanBadge plan={v.planType} />
                                          <OptionBadge option={v.optionType} />
                                          {v.isCurrentPlan && (
                                            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 font-mono">
                                              Primary
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2 px-3 font-mono font-bold text-slate-900">
                                          {v.schemeCode}
                                        </td>
                                        <td className="py-2 px-3 font-mono text-slate-500">
                                          {v.isin || '—'}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                          {v.latestNav !== null ? `₹${Number(v.latestNav).toFixed(2)}` : 'Not disclosed'}
                                          {v.navDate && (
                                            <span className="block text-[10px] text-slate-400 font-sans font-normal">
                                              {v.navDate}
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2 px-3 text-center font-mono">
                                          {v.expenseRatio !== null ? (
                                            <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                              {Number(v.expenseRatio).toFixed(2)}%
                                            </span>
                                          ) : (
                                            'Not disclosed'
                                          )}
                                        </td>
                                        <td className="py-2 px-3 text-right">
                                          <Link
                                            to={`/funds/${v.id}`}
                                            state={{ from: searchParams.toString() }}
                                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[11px] transition"
                                          >
                                            <span>Inspect</span>
                                            <ExternalLink className="w-3 h-3" />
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
        )}

        {/* 7. Pagination Bar */}
        {pagination && pagination.totalPages > 1 && (
          <div className="py-3 px-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/60">
            <span className="text-slate-500 font-medium">
              Showing page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> (
              <strong className="text-slate-800 font-mono">{pagination.total?.toLocaleString('en-IN')}</strong>{' '}
              {groupByParam === 'family' ? 'Fund Families' : 'AMFI Master Schemes'})
            </span>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => updateQuery({ page: pagination.page - 1 })}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
              >
                Previous
              </button>

              <span className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold font-mono">
                {pagination.page}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() => updateQuery({ page: pagination.page + 1 })}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
