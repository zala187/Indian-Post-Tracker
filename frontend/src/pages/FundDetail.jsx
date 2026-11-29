import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Building2,
  User,
  Award,
  Layers,
  PieChart,
  Search,
  ExternalLink,
  Shield,
  Clock,
  Coins,
  ArrowUpRight,
  TrendingUp,
  Percent,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  ShieldCheck,
  HelpCircle,
  Database,
  AlertTriangle,
  ArrowRight,
  Info,
  ChevronRight,
} from 'lucide-react';
import api from '../api/client';
import { CardSkeleton, TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import {
  PortfolioStatusBadge,
  AmfiMasterBadge,
  NavDateBadge,
  RiskBadge,
  AssetTypeBadge,
  PlanBadge,
  OptionBadge,
  IsinDisambiguationBadge,
} from '../components/StatusBadge';
import { getIsinDisambiguation } from '../utils/isinDisambiguation';
import {
  formatCurrency,
  formatAumCrores,
  formatCroresFromInr,
  formatPercentage,
  formatQuantity,
  formatDisplayDate,
} from '../utils/formatters';

const ASSET_TYPE_COLORS = {
  EQUITY: { dot: 'bg-blue-600', bar: 'bg-blue-600', pill: 'bg-blue-50 text-blue-700 border-blue-200' },
  DEBT: { dot: 'bg-emerald-600', bar: 'bg-emerald-600', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CASH_EQUIVALENT: { dot: 'bg-slate-500', bar: 'bg-slate-400', pill: 'bg-slate-100 text-slate-700 border-slate-200' },
  DERIVATIVE: { dot: 'bg-amber-500', bar: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700 border-amber-200' },
  MUTUAL_FUND_UNIT: { dot: 'bg-purple-600', bar: 'bg-purple-600', pill: 'bg-purple-50 text-purple-700 border-purple-200' },
};

const TABS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'holdings', label: 'Portfolio Holdings', icon: Layers },
  { id: 'sectors', label: 'Sector Allocation', icon: PieChart },
  { id: 'assets', label: 'Asset Allocation', icon: Coins },
  { id: 'info', label: 'Fund Information', icon: Info },
];

export default function FundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [fundData, setFundData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Holdings filter & search state
  const [holdingSearch, setHoldingSearch] = useState('');
  const [assetFilter, setAssetFilter] = useState('ALL'); // ALL, STOCKS, FOF, DEBT_CASH

  const loadFund = useCallback(() => {
    setLoading(true);
    setError(null);

    api.getFundById(id)
      .then((res) => {
        setFundData(res.data);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch mutual fund details');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    loadFund();
  }, [loadFund]);

  const handleBack = () => {
    const fromQuery = location.state?.from;
    if (fromQuery) {
      navigate(`/funds?${fromQuery}`);
    } else {
      navigate('/funds');
    }
  };

  const { fund, allocationSummary = [], holdings = [] } = fundData || {};

  // Calculate unique portfolio holdings market value in INR Crores
  const portfolioMarketValueCrores = useMemo(() => {
    if (fund?.portfolioMarketValueCrores) return Number(fund.portfolioMarketValueCrores);
    if (holdings && holdings.length > 0) {
      const sumInr = holdings.reduce((acc, h) => acc + (Number(h.marketValueInInr) || 0), 0);
      if (sumInr > 0) return Math.round((sumInr / 10000000) * 10000) / 10000;
    }
    return null;
  }, [fund, holdings]);

  // Family AUM
  const effectiveFamilyAum = useMemo(() => {
    if (!fund) return null;
    if (fund.familyAumCrores !== null && fund.familyAumCrores !== undefined && !isNaN(Number(fund.familyAumCrores))) {
      return Number(fund.familyAumCrores);
    }
    return null;
  }, [fund]);

  // Disambiguation info for duplicate ISIN
  const duplicateInfo = useMemo(() => {
    if (!fund?.isin) return null;
    return getIsinDisambiguation(fund.isin, fund.schemeCode);
  }, [fund?.isin, fund?.schemeCode]);

  // Sector Exposure breakdown calculation
  const sectorBreakdown = useMemo(() => {
    if (!holdings || holdings.length === 0) return [];
    const sectorMap = new Map();
    let totalMkt = 0;

    holdings.forEach((h) => {
      const sector = h.sector || (h.assetType === 'CASH_EQUIVALENT' ? 'Cash & Net Assets' : 'Other');
      const val = Number(h.marketValueInInr) || 0;
      totalMkt += val;
      sectorMap.set(sector, (sectorMap.get(sector) || 0) + val);
    });

    if (totalMkt === 0) return [];

    return Array.from(sectorMap.entries())
      .map(([name, value]) => ({
        name,
        value,
        pct: (value / totalMkt) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [holdings]);

  // Filter holdings
  const filteredHoldings = useMemo(() => {
    if (!holdings) return [];
    return holdings.filter((h) => {
      if (assetFilter === 'STOCKS' && h.assetType !== 'EQUITY') return false;
      if (assetFilter === 'FOF' && h.assetType !== 'MUTUAL_FUND_UNIT') return false;
      if (assetFilter === 'DEBT_CASH' && h.assetType !== 'DEBT' && h.assetType !== 'CASH_EQUIVALENT') return false;

      if (holdingSearch.trim()) {
        const q = holdingSearch.toLowerCase();
        const matchName = h.name?.toLowerCase().includes(q);
        const matchIsin = h.isin?.toLowerCase().includes(q);
        const matchTicker = h.ticker?.toLowerCase().includes(q);
        const matchSector = h.sector?.toLowerCase().includes(q);
        if (!matchName && !matchIsin && !matchTicker && !matchSector) return false;
      }

      return true;
    });
  }, [holdings, assetFilter, holdingSearch]);

  // Tab counts
  const tabCounts = useMemo(() => {
    if (!holdings) return { all: 0, stocks: 0, fof: 0, debtCash: 0 };
    return {
      all: holdings.length,
      stocks: holdings.filter((h) => h.assetType === 'EQUITY').length,
      fof: holdings.filter((h) => h.assetType === 'MUTUAL_FUND_UNIT').length,
      debtCash: holdings.filter((h) => h.assetType === 'DEBT' || h.assetType === 'CASH_EQUIVALENT').length,
    };
  }, [holdings]);

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <TableSkeleton rows={8} cols={6} />
        </div>
      </div>
    );
  }

  if (error || !fundData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={handleBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fund Explorer</span>
        </button>
        <ErrorMessage
          title="Mutual Fund Not Found"
          message={error || `Could not find fund with identifier '${id}'.`}
          onRetry={loadFund}
        />
      </div>
    );
  }

  const isVerifiedLive = fund.portfolioStatus === 'PORTFOLIO_VERIFIED' || fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY';
  const isHistoricalDisclosure =
    fund.portfolioStatus === 'HISTORICAL_DISCLOSURE_ONLY' ||
    (Boolean(fund.portfolioMonth) && fund.portfolioMonth < '2026-01-01');
  const reportingDateFormatted = fund.portfolioMonth ? formatDisplayDate(fund.portfolioMonth) : (fund.portfolioDate ? formatDisplayDate(fund.portfolioDate) : 'Not disclosed');
  const schemeStructure = (() => {
    const rawCat = `${fund.category || ''} ${fund.subCategory || ''} ${fund.schemeName || ''}`.toLowerCase();
    if (rawCat.includes('etf')) return 'Exchange-Traded (ETF)';
    if (rawCat.includes('fmp') || rawCat.includes('fixed maturity') || rawCat.includes('close')) return 'Closed-Ended';
    if (rawCat.includes('interval')) return 'Interval';
    return 'Open-Ended';
  })();
  const topHoldings = [...holdings]
    .sort((a, b) => Number(b.percentageOfNav || 0) - Number(a.percentageOfNav || 0))
    .slice(0, 10);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Breadcrumb Back Button */}
      <div>
        <button
          onClick={handleBack}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Fund Explorer</span>
        </button>
      </div>

      {/* Main Fund Overview Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        {/* Top Badges Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              {fund.category}
            </span>
            <span className="px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200">
              AMFI: {fund.schemeCode}
            </span>
            {fund.isin && (
              <span className="px-2.5 py-0.5 rounded text-xs font-mono font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                ISIN: {fund.isin}
              </span>
            )}
            {duplicateInfo && (
              <IsinDisambiguationBadge size="md" title={duplicateInfo.explanation} />
            )}
            <PlanBadge plan={fund.planType} />
            <OptionBadge option={fund.optionType} />
            <span className="px-2.5 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
              {schemeStructure}
            </span>
            <NavDateBadge date={fund.navDate} />
            <PortfolioStatusBadge
              isVerified={isVerifiedLive}
              month={fund.portfolioMonth || fund.portfolioDate || null}
              reportingStatus={fund.reportingMonthStatus}
            />
            <AmfiMasterBadge />
          </div>

          <RiskBadge risk={fund.riskLevel} />
        </div>

        {/* Title & AMC */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {fund.schemeName.replace(' [DEMO FIXTURE]', '')}
          </h1>
          <div className="flex items-center space-x-2 mt-1.5 text-xs sm:text-sm text-slate-500 font-medium">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span>{fund.amc?.name}</span>
            {fund.amc?.websiteUrl && (
              <a
                href={fund.amc.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:text-blue-700 inline-flex items-center ml-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Companion Plan & Option Switcher */}
        {fund.familyVariants && fund.familyVariants.length > 1 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                <span>PLAN & OPTION VARIANTS ({fund.familyVariants.length} REGISTERED SCHEMES)</span>
              </span>
              <span className="text-[11px] text-slate-400">
                Switch to view variant-specific NAV, TER and AMFI Code
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-0.5">
              {fund.familyVariants.map((v) => {
                const isCurrent = v.id === fund.id || v.schemeCode === fund.schemeCode;
                return (
                  <Link
                    key={v.id}
                    to={`/funds/${v.id}`}
                    state={{ from: location.state?.from }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                      isCurrent
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{v.planType} • {v.optionType}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                      isCurrent ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {v.schemeCode}
                    </span>
                    {v.latestNav !== null && (
                      <span className={`text-[11px] font-mono font-bold ${
                        isCurrent ? 'text-blue-300' : 'text-slate-900'
                      }`}>
                        ₹{Number(v.latestNav).toFixed(2)}
                      </span>
                    )}
                    {v.expenseRatio !== null && (
                      <span className={`text-[10px] font-mono ${
                        isCurrent ? 'text-slate-300' : 'text-slate-500'
                      }`}>
                        TER: {Number(v.expenseRatio).toFixed(2)}%
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Prominent Statutory Reporting Date Banner (Separating Current vs Historical Disclosures) */}
      <div className={`rounded-xl border p-4 text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
        isHistoricalDisclosure
          ? 'bg-amber-50/90 border-amber-300 text-amber-900'
          : isVerifiedLive
          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
          : 'bg-slate-50 border-slate-200 text-slate-700'
      }`}>
        <div className="flex items-start space-x-3">
          <Calendar className={`w-5 h-5 shrink-0 mt-0.5 ${
            isHistoricalDisclosure ? 'text-amber-600' : isVerifiedLive ? 'text-emerald-600' : 'text-slate-400'
          }`} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm">
                Portfolio Reporting Date: <span className="font-mono underline">{reportingDateFormatted}</span>
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                isHistoricalDisclosure
                  ? 'bg-amber-200 text-amber-900 border border-amber-300'
                  : isVerifiedLive
                  ? 'bg-emerald-200 text-emerald-900 border border-emerald-300'
                  : 'bg-slate-200 text-slate-700'
              }`}>
                {isHistoricalDisclosure ? 'Historical Baseline Filing' : isVerifiedLive ? 'Current Statutory Disclosure' : 'Disclosure Unavailable'}
              </span>
            </div>
            <p className="text-[11px] mt-0.5 leading-normal opacity-90">
              {isHistoricalDisclosure ? (
                <>
                  Historical baseline portfolio disclosed as of {reportingDateFormatted}. Kept separately from current 2026 filings. NAV is valued up to {fund.navDate ? formatDisplayDate(fund.navDate) : '—'}.
                </>
              ) : isVerifiedLive ? (
                <>
                  Official monthly portfolio filing verified under SEBI (Mutual Funds) Regulations. Daily AMFI NAV valuation is recorded as of{' '}
                  <strong>{fund.navDate ? formatDisplayDate(fund.navDate) : '—'}</strong>.
                  {fund.hasHistoricalDisclosure && (
                    <span className="ml-1.5 text-emerald-800/90">
                      (Historical baseline filings prior to 2026 are stored separately from active holdings.)
                    </span>
                  )}
                </>
              ) : (
                <>This scheme is officially registered with AMFI, but its detailed monthly portfolio holdings workbook has not yet been ingested.</>
              )}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center space-x-2 font-mono text-[11px]">
          <span className="text-slate-500">Total Positions:</span>
          <span className="font-bold px-2 py-0.5 bg-white rounded border border-slate-200 text-slate-900">
            {holdings.length} Holdings
          </span>
        </div>
      </div>

      {/* AMFI Duplicate ISIN Notice if applicable */}
      {duplicateInfo && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold">Official AMFI Notice: Shared Growth ISIN ({fund.isin})</span>
            <p className="text-amber-800 text-[11px] leading-relaxed">
              {duplicateInfo.explanation} Sibling scheme: <strong>{duplicateInfo.schemeInfo?.siblingName}</strong> (AMFI: {duplicateInfo.schemeInfo?.siblingCode}).
            </p>
          </div>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto scrollbar-none" aria-label="Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            let countBadge = null;
            if (tab.id === 'holdings') countBadge = holdings.length;
            if (tab.id === 'sectors') countBadge = sectorBreakdown.length;
            if (tab.id === 'assets') countBadge = allocationSummary.length;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-3.5 font-semibold text-xs rounded-t-xl transition whitespace-nowrap flex items-center space-x-2 border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-blue-600 bg-blue-50/30'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {countBadge !== null && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 6 Key Financial Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Family AUM */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                FAMILY AUM
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                  {effectiveFamilyAum !== null ? formatAumCrores(effectiveFamilyAum) : 'Not Disclosed'}
                </div>
                <span className="inline-block text-[10px] text-slate-500 mt-1 font-medium">
                  {effectiveFamilyAum !== null ? 'Shared Scheme Corpus' : 'Official Corpus Pending'}
                </span>
              </div>
            </div>

            {/* Plan AUM */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                INDIVIDUAL PLAN AUM
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                  {fund.planAumCrores !== null && fund.isOptionAumDisclosed ? formatAumCrores(fund.planAumCrores) : 'Not Disclosed'}
                </div>
                <span className="inline-block text-[10px] text-slate-400 mt-1">
                  {fund.planAumCrores !== null && fund.isOptionAumDisclosed ? 'Option-level reported' : 'Option AUM not disclosed'}
                </span>
              </div>
            </div>

            {/* Holdings Value Sum */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                HOLDINGS VALUE SUM
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-blue-700 font-mono tracking-tight break-words">
                  {portfolioMarketValueCrores !== null ? formatAumCrores(portfolioMarketValueCrores) : (isVerifiedLive ? '₹0.00 Cr' : '—')}
                </div>
                <span className="inline-block text-[10px] text-blue-600 mt-1 font-medium">
                  Sum of verified holdings
                </span>
              </div>
            </div>

            {/* NAV */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                LATEST NAV
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                  {formatCurrency(fund.latestNav)}
                </div>
                <span className="inline-block text-[10px] text-slate-400 mt-1">
                  Date: {fund.navDate ? formatDisplayDate(fund.navDate) : 'Not Disclosed'}
                </span>
              </div>
            </div>

            {/* Expense Ratio */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                EXPENSE RATIO (TER)
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-emerald-600 font-mono tracking-tight break-words">
                  {fund.expenseRatio !== null ? formatPercentage(fund.expenseRatio) : 'Not Disclosed'}
                </div>
                <span className="inline-block text-[10px] text-slate-400 mt-1">
                  {fund.expenseRatio !== null ? 'Annual expense fee' : 'Pending disclosure'}
                </span>
              </div>
            </div>

            {/* Portfolio Turnover */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                PORTFOLIO TURNOVER
              </span>
              <div className="mt-2.5">
                <div className="text-xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                  {fund.turnoverRatio ? `${fund.turnoverRatio}%` : 'Not Disclosed'}
                </div>
                <span className="inline-block text-[10px] text-slate-400 mt-1">
                  {fund.turnoverRatio ? 'Factsheet disclosure' : 'Awaiting factsheet'}
                </span>
              </div>
            </div>
          </div>

          {/* Stewardship & Benchmark Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
              <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <User className="w-3.5 h-3.5 text-blue-500" />
                <span>FUND MANAGEMENT TEAM</span>
              </div>
              <div className="text-sm font-bold text-slate-900 mt-2">
                {fund.fundManager || (isVerifiedLive ? 'Statutory AMC Disclosure Pending' : 'Awaiting Factsheet Disclosure')}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {fund.fundManager ? 'Primary portfolio management team' : 'Pending official release'}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
              <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <Award className="w-3.5 h-3.5 text-emerald-500" />
                <span>BENCHMARK INDEX</span>
              </div>
              <div className="text-sm font-bold text-slate-900 mt-2">
                {fund.benchmark || 'Awaiting Factsheet Disclosure'}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {fund.benchmark ? 'Official statutory benchmark' : 'Statutory benchmark pending SID'}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
              <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <Shield className="w-3.5 h-3.5 text-purple-500" />
                <span>EXIT LOAD POLICY</span>
              </div>
              <div className="text-xs font-semibold text-slate-800 mt-2 line-clamp-2">
                {fund.exitLoad || (isVerifiedLive ? 'Refer Scheme Information Document (SID)' : 'Awaiting Factsheet Disclosure')}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {fund.exitLoad ? 'Redemption and lock-in structure' : 'Refer official SID terms'}
              </p>
            </div>
          </div>

          {/* Allocation & Sector Preview Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Asset Allocation Preview */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Coins className="w-4 h-4 text-blue-600" />
                  <h3 className="font-bold text-sm text-slate-900">Asset Class Allocation</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('assets')}
                  className="text-xs text-blue-600 hover:underline font-semibold flex items-center space-x-0.5"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Stacked bar */}
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                {allocationSummary.map((alloc) => {
                  const cfg = ASSET_TYPE_COLORS[alloc.assetType] || { bar: 'bg-slate-400' };
                  const width = Math.max(alloc.percentageOfNav, 1);
                  return (
                    <div
                      key={alloc.assetType}
                      className={`${cfg.bar} transition-all`}
                      style={{ width: `${width}%` }}
                      title={`${alloc.label}: ${alloc.percentageOfNav}%`}
                    />
                  );
                })}
              </div>

              {/* Allocation List */}
              <div className="divide-y divide-slate-100 text-xs">
                {allocationSummary.slice(0, 4).map((alloc) => (
                  <div key={alloc.assetType} className="py-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{alloc.label || alloc.assetType}</span>
                    <div className="font-mono text-xs">
                      <span className="font-bold text-slate-900">{alloc.percentageOfNav}%</span>
                      <span className="text-slate-400 text-[11px] ml-2">
                        ₹{alloc.totalMarketValueInInr ? Math.round(alloc.totalMarketValueInInr / 10000000).toLocaleString('en-IN') : 0} Cr
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Sectors Preview */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <PieChart className="w-4 h-4 text-purple-600" />
                  <h3 className="font-bold text-sm text-slate-900">Top Sectors</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('sectors')}
                  className="text-xs text-blue-600 hover:underline font-semibold flex items-center space-x-0.5"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 pt-1 text-xs">
                {sectorBreakdown.slice(0, 4).map((sector) => (
                  <div key={sector.name} className="space-y-1">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slate-700 truncate max-w-[200px]">{sector.name}</span>
                      <span className="font-mono font-bold text-slate-900">{sector.pct.toFixed(2)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(3, sector.pct * 3))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top 10 Holdings Visualization */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">Top 10 Portfolio Holdings (by % Weight)</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('holdings')}
                className="text-xs text-blue-600 hover:underline font-semibold flex items-center space-x-0.5 self-start sm:self-auto"
              >
                <span>View All {holdings.length} Holdings</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {topHoldings.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No verified portfolio holdings disclosed for this scheme.
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                {(() => {
                  const maxPct = Math.max(
                    ...topHoldings.map((item) => Number(item.percentageOfNav || 0)),
                    1
                  );
                  return topHoldings.map((h, idx) => {
                    const pctVal = Number(h.percentageOfNav || 0);
                    const barWidth = Math.min(100, Math.max(2, (pctVal / maxPct) * 100));
                    const isStockLink = Boolean(h.isin && h.assetType === 'EQUITY');
                    const isFoFLink = Boolean(h.isin && h.assetType === 'MUTUAL_FUND_UNIT');

                    return (
                      <div key={h.id || `${h.isin || h.name}-${idx}`} className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center space-x-2 min-w-0">
                            <span className="font-mono text-[10px] font-bold text-slate-400 w-5 shrink-0">
                              #{idx + 1}
                            </span>
                            {isStockLink ? (
                              <Link
                                to={`/securities/${h.isin}`}
                                className="font-semibold text-slate-800 hover:text-blue-600 truncate inline-flex items-center space-x-1"
                              >
                                <span className="truncate">{h.name}</span>
                                <ArrowUpRight className="w-3 h-3 shrink-0 text-slate-400" />
                              </Link>
                            ) : isFoFLink ? (
                              <Link
                                to={`/funds/${h.isin}`}
                                className="font-semibold text-purple-700 hover:underline truncate inline-flex items-center space-x-1"
                              >
                                <span className="truncate">{h.name}</span>
                                <ArrowUpRight className="w-3 h-3 shrink-0 text-purple-400" />
                              </Link>
                            ) : (
                              <span className="font-semibold text-slate-800 truncate">{h.name}</span>
                            )}
                            {h.sector && (
                              <span className="hidden sm:inline-block text-[10px] text-slate-400 truncate max-w-[160px]">
                                • {h.sector}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-3 font-mono shrink-0">
                            <span className="text-[11px] text-slate-500">
                              {formatCroresFromInr(h.marketValueInInr)}
                            </span>
                            <span className="font-bold text-slate-900 bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-[11px] min-w-[54px] text-right">
                              {formatPercentage(h.percentageOfNav)}
                            </span>
                          </div>
                        </div>

                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Portfolio Holdings */}
      {activeTab === 'holdings' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Detailed Portfolio Holdings ({holdings.length} Positions)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Official statutory filing as of {reportingDateFormatted}. Click any equity security to inspect mutual fund cross-holdings.
              </p>
            </div>

            {/* Holdings Search */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={holdingSearch}
                onChange={(e) => setHoldingSearch(e.target.value)}
                placeholder="Search holding, ticker or sector..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
              {holdingSearch && (
                <button
                  onClick={() => setHoldingSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Sub-Filter Tabs */}
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2.5 overflow-x-auto text-xs font-semibold">
            {[
              { id: 'ALL', label: 'All Holdings', count: tabCounts.all },
              { id: 'STOCKS', label: 'Stocks', count: tabCounts.stocks },
              { id: 'FOF', label: 'Underlying Funds', count: tabCounts.fof },
              { id: 'DEBT_CASH', label: 'Debt & Cash', count: tabCounts.debtCash },
            ].map((tab) => {
              const active = assetFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAssetFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition flex items-center space-x-1.5 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    active ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Holdings Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  <th scope="col" className="py-3 px-4">SECURITY NAME</th>
                  <th scope="col" className="py-3 px-3 font-mono">ISIN</th>
                  <th scope="col" className="py-3 px-3 text-center">ASSET TYPE</th>
                  <th scope="col" className="py-3 px-3">SECTOR</th>
                  <th scope="col" className="py-3 px-4 text-right">QUANTITY</th>
                  <th scope="col" className="py-3 px-4 text-right">MARKET VALUE</th>
                  <th scope="col" className="py-3 px-4 text-right">ALLOCATION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {holdings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 space-y-2">
                      <Database className="w-8 h-8 mx-auto text-slate-300" />
                      <div className="text-sm font-semibold text-slate-700">Portfolio Holdings Unavailable</div>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        This scheme's monthly portfolio disclosure report has not been disclosed or ingested yet.
                      </p>
                    </td>
                  </tr>
                ) : filteredHoldings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                      No holdings match your search filter.
                    </td>
                  </tr>
                ) : (
                  filteredHoldings.map((h) => {
                    const isStock = h.assetType === 'EQUITY';
                    const isFoF = h.assetType === 'MUTUAL_FUND_UNIT';

                    return (
                      <tr key={h.id} className="hover:bg-slate-50/70 transition-colors group">
                        {/* Name */}
                        <td className="py-3 px-4 max-w-xs">
                          {isStock ? (
                            <Link
                              to={`/securities/${h.isin}`}
                              className="font-bold text-slate-900 group-hover:text-blue-600 transition inline-flex items-center space-x-1"
                            >
                              <span>{h.name}</span>
                              <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                            </Link>
                          ) : isFoF ? (
                            <Link
                              to={`/funds/${h.isin}`}
                              className="font-bold text-purple-700 hover:underline inline-flex items-center space-x-1"
                            >
                              <span>{h.name}</span>
                              <ArrowUpRight className="w-3 h-3 text-purple-400" />
                            </Link>
                          ) : (
                            <span className="font-bold text-slate-800">{h.name}</span>
                          )}
                          {h.ticker && (
                            <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                              {h.ticker}
                            </div>
                          )}
                        </td>

                        {/* ISIN */}
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                          {h.isin || '—'}
                        </td>

                        {/* Asset Type */}
                        <td className="py-3 px-3 text-center">
                          <AssetTypeBadge type={h.assetType} />
                        </td>

                        {/* Sector */}
                        <td className="py-3 px-3 text-slate-600 font-medium">
                          {h.sector || '—'}
                        </td>

                        {/* Quantity */}
                        <td className="py-3 px-4 text-right font-mono text-slate-700 whitespace-nowrap">
                          {formatQuantity(h.quantity)}
                        </td>

                        {/* Market Value */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                          {formatCroresFromInr(h.marketValueInInr)}
                        </td>

                        {/* Allocation % */}
                        <td className="py-3 px-4 text-right font-mono whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                            {formatPercentage(h.percentageOfNav)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Sector Allocation */}
      {activeTab === 'sectors' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Sector Exposure Breakdown ({sectorBreakdown.length} Sectors Active)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Portfolio industry diversification based on authentic statutory disclosures
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  <th scope="col" className="py-3 px-4">SECTOR NAME</th>
                  <th scope="col" className="py-3 px-4 text-right">TOTAL VALUE (₹ CR)</th>
                  <th scope="col" className="py-3 px-4 text-right">WEIGHT (%)</th>
                  <th scope="col" className="py-3 px-4 w-48">DISTRIBUTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {sectorBreakdown.map((sec) => (
                  <tr key={sec.name} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-800">{sec.name}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700">
                      ₹{(sec.value / 10000000).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Cr
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {sec.pct.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${Math.min(100, Math.max(2, sec.pct * 2.5))}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Asset Allocation */}
      {activeTab === 'assets' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Asset Class Allocation (100% Portfolio Corpus)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Aggregated distribution across equity, debt, money-market instruments, and underlying mutual funds
            </p>
          </div>

          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            {allocationSummary.map((alloc) => {
              const cfg = ASSET_TYPE_COLORS[alloc.assetType] || { bar: 'bg-slate-400' };
              const width = Math.max(alloc.percentageOfNav, 1);
              return (
                <div
                  key={alloc.assetType}
                  className={`${cfg.bar} transition-all`}
                  style={{ width: `${width}%` }}
                  title={`${alloc.label}: ${alloc.percentageOfNav}%`}
                />
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  <th scope="col" className="py-3 px-4">ASSET CLASS</th>
                  <th scope="col" className="py-3 px-4 text-center">HOLDINGS COUNT</th>
                  <th scope="col" className="py-3 px-4 text-right">TOTAL MARKET VALUE</th>
                  <th scope="col" className="py-3 px-4 text-right">ALLOCATION (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {allocationSummary.map((alloc) => {
                  const cfg = ASSET_TYPE_COLORS[alloc.assetType] || { dot: 'bg-slate-400' };
                  return (
                    <tr key={alloc.assetType} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center space-x-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`}></span>
                        <span>{alloc.label || alloc.assetType}</span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono">{alloc.holdingsCount}</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        ₹{alloc.totalMarketValueInInr ? Math.round(alloc.totalMarketValueInInr / 10000000).toLocaleString('en-IN') : 0} Cr
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {alloc.percentageOfNav}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Fund Information */}
      {activeTab === 'info' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Fund Identification & Regulatory Profile</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Official parameters from the Association of Mutual Funds in India (AMFI) and Scheme Information Document
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Scheme Name</span>
                <span className="font-bold text-slate-900">{fund.schemeName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Asset Management Company</span>
                <span className="font-semibold text-slate-800">{fund.amc?.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">AMFI Scheme Code</span>
                <span className="font-mono font-bold text-slate-900">{fund.schemeCode}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Statutory ISIN</span>
                <span className="font-mono font-bold text-slate-900">{fund.isin || '—'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Plan & Option</span>
                <span className="font-semibold text-slate-800">{fund.planType} • {fund.optionType}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Category</span>
                <span className="font-semibold text-slate-800">{fund.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Riskometer Level</span>
                <span className="font-semibold text-slate-800">{fund.riskLevel || 'Moderate'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Benchmark Index</span>
                <span className="font-semibold text-slate-800">{fund.benchmark || 'Awaiting Factsheet'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Fund Manager</span>
                <span className="font-semibold text-slate-800">{fund.fundManager || 'Pending Disclosure'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Exit Load</span>
                <span className="font-semibold text-slate-800">{fund.exitLoad || 'Refer SID'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
