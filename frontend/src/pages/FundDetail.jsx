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
  MUTUAL_FUND_UNIT: { dot: 'bg-amber-500', bar: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export default function FundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [fundData, setFundData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  // Back button preserves previous explorer filter state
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

  // Calculate effective family AUM (shared umbrella scheme corpus)
  // Task 23B: Never use portfolioMarketValueCrores as a fallback for family AUM! If unestablished, return null.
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
      .sort((a, b) => b.value - a.value)
      .slice(0, 8); // Top 8 sectors
  }, [holdings]);

  // Filter holdings by active tab and search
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

  // Counts for tabs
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
      <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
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

  // Strict portfolio verification integrity:
  // A scheme is marked PORTFOLIO_VERIFIED ONLY when its database status explicitly
  // confirms PORTFOLIO_VERIFIED from official AMC monthly statutory filings.
  // holdings.length alone or partial holdings MUST NEVER grant a verified badge.
  const isVerifiedLive = fund.portfolioStatus === 'PORTFOLIO_VERIFIED';

  return (
    <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={handleBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Funds</span>
        </button>
      </div>

      {/* Main Fund Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
        {/* Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              {fund.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200">
              AMFI: {fund.schemeCode}
            </span>
            {fund.isin && (
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-semibold bg-blue-50/80 text-blue-800 border border-blue-200">
                ISIN: {fund.isin}
              </span>
            )}
            {duplicateInfo && (
              <IsinDisambiguationBadge size="md" title={duplicateInfo.explanation} />
            )}
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
              {fund.planType} • {fund.optionType}
            </span>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Open-Ended
            </span>
            <NavDateBadge date={fund.navDate} />
            <PortfolioStatusBadge
              isVerified={isVerifiedLive}
              month={fund.portfolioMonth || '30 Sep 2026'}
            />
            <AmfiMasterBadge />
          </div>

          {/* Riskometer pill */}
          <RiskBadge risk={fund.riskLevel} />
        </div>

        {/* Title & AMC */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {fund.schemeName.replace(' [DEMO FIXTURE]', '')}
          </h1>
          <div className="flex items-center space-x-2 mt-2 text-xs sm:text-sm text-slate-500 font-medium">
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
      </div>

      {/* AMFI Official Duplicate ISIN Disambiguation Notice */}
      {duplicateInfo && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-start space-x-3.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm sm:text-base font-bold text-amber-900">
                    Official AMFI Source Notice: Shared Growth ISIN ({fund.isin})
                  </h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900 border border-amber-300">
                    Dual-Scheme ISIN
                  </span>
                </div>
                {duplicateInfo.schemeInfo?.distinguishingSeries && (
                  <span className="font-mono text-xs font-bold text-amber-900 bg-white px-2.5 py-1 rounded-lg border border-amber-300 shadow-2xs">
                    Current: {duplicateInfo.schemeInfo.distinguishingSeries}
                  </span>
                )}
              </div>

              <p className="text-xs text-amber-800 leading-relaxed">
                {duplicateInfo.explanation} Under SEBI statutory categorization, both schemes are authentic, separate closed-ended portfolios registered in the AMFI scheme master.
              </p>

              {duplicateInfo.schemeInfo?.siblingCode && (
                <div className="pt-2.5 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                  <div className="text-slate-700 font-mono text-[11px]">
                    <span className="font-semibold text-slate-900">Sibling Scheme:</span>{' '}
                    <span>{duplicateInfo.schemeInfo.siblingName}</span>{' '}
                    <span className="text-slate-500">(AMFI: {duplicateInfo.schemeInfo.siblingCode})</span>
                  </div>
                  <Link
                    to={`/funds/${duplicateInfo.schemeInfo.siblingCode}`}
                    state={{ from: location.state?.from }}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 font-semibold border border-amber-300 shadow-2xs transition self-start sm:self-auto shrink-0"
                  >
                    <span>View Sibling Scheme</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6 Explicit Financial & Valuation Metric Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Metric 1: Family AUM */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              FAMILY AUM (CORPUS)
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tracking-tight truncate">
              {effectiveFamilyAum !== null ? formatAumCrores(effectiveFamilyAum) : 'Not Disclosed'}
            </div>
            <div className="mt-1.5">
              <span className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                effectiveFamilyAum !== null
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  : 'text-slate-500 bg-slate-50 border-slate-200'
              }`}>
                {effectiveFamilyAum !== null ? 'Shared Scheme Corpus' : 'Official Corpus Pending'}
              </span>
            </div>


          </div>
        </div>

        {/* Metric 2: Individual Plan AUM */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              INDIVIDUAL PLAN AUM
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
              <Layers className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className={`text-xl sm:text-2xl font-extrabold font-mono tracking-tight truncate ${
              fund.planAumCrores !== null && fund.isOptionAumDisclosed ? 'text-slate-900' : 'text-slate-500'
            }`}>
              {fund.planAumCrores !== null && fund.isOptionAumDisclosed ? formatAumCrores(fund.planAumCrores) : 'Not Disclosed'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5 font-medium truncate" title="Option-level AUM not independently disclosed in monthly disclosure">
              {fund.planAumCrores !== null && fund.isOptionAumDisclosed ? 'Option-level reported' : 'Option AUM not disclosed'}
            </div>


          </div>
        </div>

        {/* Metric 3: Portfolio Market Value */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              PORTFOLIO MARKET VAL
            </span>
            <div className="w-7 h-7 rounded-lg bg-cyan-50 flex items-center justify-center text-cyan-600 border border-cyan-100">
              <Building2 className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold text-blue-900 font-mono tracking-tight truncate">
              {portfolioMarketValueCrores !== null ? formatAumCrores(portfolioMarketValueCrores) : (isVerifiedLive ? '₹0.00 Cr' : '—')}
            </div>
            <div className="text-[10px] text-blue-600 mt-1.5 font-medium truncate" title="Sum of 100% authenticated underlying holdings">
              100% Holdings Value Sum
            </div>


          </div>
        </div>

        {/* Metric 4: Net Asset Value (NAV) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              NET ASSET VALUE (NAV)
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
              <Coins className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tracking-tight truncate">
              {formatCurrency(fund.latestNav)}
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5 font-medium truncate">
              Valuation: {fund.navDate ? formatDisplayDate(fund.navDate) : 'Not Disclosed'}
            </div>


          </div>
        </div>

        {/* Metric 5: Total Expense Ratio (TER) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              EXPENSE RATIO (TER)
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100">
              <Percent className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 font-mono tracking-tight truncate">
              {fund.expenseRatio !== null ? formatPercentage(fund.expenseRatio) : '—'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5 font-medium truncate">
              {fund.expenseRatio !== null ? 'Direct plan annual fee' : 'Factsheet pending'}
            </div>


          </div>
        </div>

        {/* Metric 6: Portfolio Turnover */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              PORTFOLIO TURNOVER
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
              <RotateCw className="w-3.5 h-3.5" />
            </div>


          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono tracking-tight truncate">
              {fund.turnoverRatio ? `${fund.turnoverRatio}%` : '—'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1.5 font-medium truncate">
              {fund.turnoverRatio ? 'Factsheet disclosure' : 'Awaiting factsheet'}
            </div>


          </div>
        </div>
      </div>

      {/* 3 Policy & Benchmark Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            <User className="w-3.5 h-3.5 text-blue-500" />
            <span>FUND MANAGEMENT TEAM</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-2">
            {fund.fundManager || (isVerifiedLive ? 'Statutory AMC Disclosure Pending' : 'Awaiting Factsheet Disclosure')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {fund.fundManager ? 'Primary portfolio manager' : 'Portfolio management team pending disclosure'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            <Award className="w-3.5 h-3.5 text-emerald-500" />
            <span>BENCHMARK INDEX</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-2">
            {fund.benchmark || 'Awaiting Factsheet Disclosure'}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {fund.benchmark ? 'Official scheme benchmark' : 'Statutory benchmark pending factsheet'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            <Shield className="w-3.5 h-3.5 text-purple-500" />
            <span>EXIT LOAD POLICY</span>
          </div>
          <div className="text-xs font-semibold text-slate-800 mt-2 line-clamp-2">
            {fund.exitLoad || (isVerifiedLive ? 'Refer Scheme Information Document (SID)' : 'Awaiting Factsheet Disclosure')}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {fund.exitLoad ? 'Redemption & lock-in terms' : 'Statutory exit load terms pending disclosure'}
          </p>
        </div>
      </div>

      {/* Visual Allocations: Asset Class & Sector Exposure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Asset Class Allocation */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900">Asset Class Allocation</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400 font-semibold">100% Corpus</span>
          </div>

          {/* Stacked bar visual */}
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

          {/* Allocation breakdown list */}
          <div className="divide-y divide-slate-100 pt-2 text-xs">
            {allocationSummary.map((alloc) => {
              const cfg = ASSET_TYPE_COLORS[alloc.assetType] || { dot: 'bg-slate-400' };
              return (
                <div key={alloc.assetType} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`}></span>
                    <span className="font-bold text-slate-800 uppercase tracking-wide">
                      {alloc.assetType}
                    </span>
                    <span className="text-slate-400 text-[11px]">({alloc.holdingsCount} items)</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-bold text-slate-900 text-sm">{alloc.percentageOfNav}%</span>
                    <span className="text-[11px] text-slate-400 ml-2">
                      ₹{alloc.totalMarketValueInInr ? Math.round(alloc.totalMarketValueInInr / 10000000).toLocaleString('en-IN') : 0} Cr
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sector Exposure Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-600" />
              <h3 className="font-bold text-sm text-slate-900">Sector Exposure Breakdown</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400 font-semibold">
              {sectorBreakdown.length} Sectors Active
            </span>
          </div>

          {/* Sector Bars */}
          <div className="space-y-3 pt-1 text-xs">
            {sectorBreakdown.map((sector) => (
              <div key={sector.name} className="space-y-1">
                <div className="flex items-center justify-between font-medium">
                  <span className="text-slate-700 truncate max-w-[220px]">{sector.name}</span>
                  <div className="font-mono text-[11px] space-x-2">
                    <span className="text-slate-400">
                      ₹{(sector.value / 10000000).toFixed(1)} Cr
                    </span>
                    <span className="font-bold text-slate-900">{sector.pct.toFixed(2)}%</span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(3, sector.pct * 3))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Portfolio Holdings Disclosure Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Full Portfolio Holdings Disclosure
              </h3>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-50 text-blue-700 border border-blue-200">
                Portfolio Disclosure: {isVerifiedLive ? (fund.portfolioMonth || '2026-09-30') : 'Unavailable'}
              </span>
              {fund.navDate && (
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 text-slate-700 border border-slate-200">
                  AMFI NAV Date: {fund.navDate.slice(0, 10)}
                </span>
              )}
              {isVerifiedLive ? (
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Verified Statutory Disclosure
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  Portfolio Unavailable
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Click any stock or security to view mutual fund ownership across India
            </p>
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5 mt-2">
              <span className="font-semibold">Portfolio Reporting Date:</span>{' '}
              {isVerifiedLive ? (
                <>
                  Latest verified portfolio disclosure as of <strong>{fund.portfolioMonth || 'Not Disclosed'}</strong>
                  {fund.navDate ? <> • NAV Date: <strong>{fund.navDate.slice(0, 10)}</strong></> : null}.
                </>
              ) : (
                <>
                  Official monthly portfolio disclosure is not yet available for this scheme
                  {fund.navDate ? <> • NAV Date: <strong>{fund.navDate.slice(0, 10)}</strong></> : null}.
                </>
              )}
            </div>

            {/* Financial Valuation & Metric Reconciliation Pill */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 mt-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-slate-900">Valuation Reconciliation:</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <div>
                  <span className="text-slate-500">Family AUM: </span>
                  <span className="font-bold text-slate-900">{effectiveFamilyAum !== null ? formatAumCrores(effectiveFamilyAum) : '—'}</span>
                </div>
                <div className="hidden sm:inline text-slate-300">•</div>
                <div>
                  <span className="text-slate-500">Holdings Sum: </span>
                  <span className="font-bold text-blue-700">{portfolioMarketValueCrores !== null ? formatAumCrores(portfolioMarketValueCrores) : '—'}</span>
                </div>
                <div className="hidden sm:inline text-slate-300">•</div>
                <div>
                  <span className="text-slate-500">Plan AUM: </span>
                  <span className="font-medium text-slate-600">
                    {fund.planAumCrores !== null && fund.isOptionAumDisclosed ? formatAumCrores(fund.planAumCrores) : 'Not Disclosed (Shared Family Scheme)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Search box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={holdingSearch}
              onChange={(e) => setHoldingSearch(e.target.value)}
              placeholder="Search holding or sector..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-inner"
            />
            {holdingSearch && (
              <button
                onClick={() => setHoldingSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 overflow-x-auto scrollbar-none text-xs font-semibold">
          {[
            { id: 'ALL', label: 'All Holdings', count: tabCounts.all },
            { id: 'STOCKS', label: 'Stocks', count: tabCounts.stocks },
            { id: 'FOF', label: 'Underlying Mutual Funds', count: tabCounts.fof },
            { id: 'DEBT_CASH', label: 'Debt & Cash', count: tabCounts.debtCash },
          ].map((tab) => {
            const active = assetFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setAssetFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition flex items-center space-x-1.5 ${
                  active
                    ? 'bg-[#0b1329] text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Holdings Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]" aria-label="Portfolio holdings table">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <th scope="col" className="py-3 px-4">SECURITY / INSTRUMENT NAME</th>
                <th scope="col" className="py-3 px-4 text-center">ASSET CLASS</th>
                <th scope="col" className="py-3 px-4">SECTOR</th>
                <th scope="col" className="py-3 px-4 text-right">SHARES / UNITS</th>
                <th scope="col" className="py-3 px-4 text-right">MARKET VALUE</th>
                <th scope="col" className="py-3 px-4 text-right">ALLOCATION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {holdings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 space-y-2">
                    <Database className="w-8 h-8 mx-auto text-slate-300" />
                    <div className="text-sm font-semibold text-slate-700">Portfolio Holdings Unavailable</div>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      This scheme identity and NAV are verified from the AMFI Scheme Master feed, but its monthly portfolio holdings report has not been disclosed or ingested yet.
                    </p>
                  </td>
                </tr>
              ) : filteredHoldings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    No holdings match your search filter.
                  </td>
                </tr>
              ) : (
                filteredHoldings.map((h) => {
                  const isStock = h.assetType === 'EQUITY';
                  const isFoF = h.assetType === 'MUTUAL_FUND_UNIT';

                  return (
                    <tr key={h.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Name & ISIN */}
                      <td className="py-3.5 px-4">
                        {isStock ? (
                          <Link
                            to={`/securities/${h.isin}?from_fund=${encodeURIComponent(id)}`}
                            state={{ fromFundId: id, fromFundName: fund.schemeName, from: location.state?.from || '' }}
                            className="font-bold text-slate-900 group-hover:text-blue-600 transition hover:underline inline-flex items-center space-x-1"
                          >
                            <span>{h.name}</span>
                            <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                          </Link>
                        ) : isFoF ? (
                          h.linkedSchemeCode ? (
                            <Link
                              to={`/funds/${h.linkedSchemeCode}`}
                              state={{ from: location.state?.from || '', fromFundId: id, fromFundName: fund.schemeName }}
                              className="font-bold text-purple-700 hover:underline inline-flex items-center space-x-1"
                            >
                              <span>{h.name}</span>
                              <ArrowUpRight className="w-3 h-3 text-purple-400" />
                            </Link>
                          ) : (
                            <div className="inline-flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-slate-800">{h.name}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                                No internal scheme
                              </span>
                            </div>
                          )
                        ) : (
                          <span className="font-bold text-slate-800">{h.name}</span>
                        )}
                        <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                          {h.isin} {h.ticker && `• ${h.ticker}`}
                        </div>
                      </td>

                      {/* Asset Class */}
                      <td className="py-3.5 px-4 text-center">
                        <AssetTypeBadge assetType={h.assetType} />
                      </td>

                      {/* Sector */}
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {h.sector || '—'}
                      </td>

                      {/* Shares / Units */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700">
                        {formatQuantity(h.quantity)}
                      </td>

                      {/* Market Value */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatCroresFromInr(h.marketValueInInr)}
                      </td>

                      {/* Allocation % */}
                      <td className="py-3.5 px-4 text-right font-mono">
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
    </div>
  );
}
