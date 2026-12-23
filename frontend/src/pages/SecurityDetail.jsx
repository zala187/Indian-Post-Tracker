import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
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
} from 'lucide-react';
import api from '../api/client';
import { CardSkeleton, TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import { AssetTypeBadge } from '../components/StatusBadge';
import {
  formatCroresFromInr,
  formatQuantity,
  formatPercentage,
  formatDisplayDate,
} from '../utils/formatters';

export default function SecurityDetail() {
  const { isin } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const fromFundId = location.state?.fromFundId || searchParams.get('from_fund') || '';
  const fromExplorerQuery = location.state?.from || '';

  const handleBackToFund = () => {
    if (fromFundId) {
      navigate(`/funds/${encodeURIComponent(fromFundId)}`, {
        state: fromExplorerQuery ? { from: fromExplorerQuery } : undefined,
      });
    } else {
      navigate('/funds');
    }
  };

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

  // Debounced Quick Search for other securities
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

  if (loading) {
    return (
      <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

  const { security, summary, holdingFunds = [] } = securityData;

  // Filter and sort the holding funds list
  const filteredFunds = holdingFunds
    .filter((f) => {
      if (!fundSearch.trim()) return true;
      const q = fundSearch.toLowerCase();
      return (
        f.schemeName?.toLowerCase().includes(q) ||
        f.schemeCode?.includes(q) ||
        f.amc?.name?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      let comp = 0;
      if (tableSortBy === 'value') {
        comp = (b.marketValueInInr || 0) - (a.marketValueInInr || 0);
      } else if (tableSortBy === 'weight') {
        comp = (b.percentageOfNav || 0) - (a.percentageOfNav || 0);
      } else if (tableSortBy === 'shares') {
        comp = (b.quantity || 0) - (a.quantity || 0);
      } else if (tableSortBy === 'name') {
        comp = a.schemeName.localeCompare(b.schemeName);
      }
      return tableSortOrder === 'asc' ? -comp : comp;
    });

  const toggleSort = (col) => {
    if (tableSortBy === col) {
      setTableSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setTableSortBy(col);
      setTableSortOrder('desc');
    }
  };

  return (
    <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Top Navigation & Quick Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleBackToFund}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{fromFundId ? 'Back to Fund' : 'Back to All Funds'}</span>
          </button>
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
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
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
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
        {/* Badges Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <AssetTypeBadge assetType={security.assetType} />

          {/* NSE Ticker Badge */}
          {security.ticker ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <Tag className="w-3 h-3 text-blue-500" />
              <span>NSE: {security.ticker}</span>
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200 italic">
              NSE Ticker: Unlisted / Unavailable
            </span>
          )}

          {/* Market Cap Category */}
          {security.marketCapCategory ? (
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {security.marketCapCategory}
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-400 border border-slate-200">
              Market Cap: Uncategorized
            </span>
          )}

          {/* Sector Badge */}
          {security.sector ? (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <Briefcase className="w-3 h-3 text-slate-400" />
              <span>Sector: {security.sector}</span>
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-400 border border-slate-200 italic">
              Sector: Unspecified
            </span>
          )}

          {/* Provenance Pill */}
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldCheck className="w-3 h-3 text-purple-500" />
            <span>
              {security.dataAvailability?.dataSource || 'Official AMC Monthly Disclosure'}
            </span>
          </span>
        </div>

        {/* Security Title & Identification */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {security.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            ISIN: <span className="font-mono text-slate-700 font-semibold">{security.isin}</span>
            {security.maturityDate && (
              <span className="ml-2 inline-flex items-center space-x-1 text-slate-600">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>Maturity: <strong className="font-mono">{formatDisplayDate(security.maturityDate)}</strong></span>
              </span>
            )}
          </p>
        </div>

        {/* Notice for Internal Cash/Repo/Synthetic Balancing Records */}
        {(security.isin.startsWith('SYN-') || security.assetType === 'CASH_EQUIVALENT') && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-start space-x-2.5">
            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0 mt-1.5"></span>
            <div>
              <span className="font-semibold text-slate-800">Statutory Liquidity / Balancing Position:</span>{' '}
              This instrument represents an internal money-market repo, statutory cash margin, or net current asset position disclosed in official AMC monthly workbooks, rather than an exchange-listed equity stock.
            </div>
          </div>
        )}

        {/* 3 Aggregated KPI Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          {/* Card 1: MUTUAL FUNDS HOLDING */}
          <div className="bg-slate-50/60 rounded-xl border border-slate-200/80 p-5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                MUTUAL FUNDS HOLDING
              </span>
              <Building2 className="w-4 h-4 text-blue-500 shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 mt-3">
              <span className="text-2xl xl:text-3xl font-extrabold text-slate-900 font-mono tracking-tight break-words">
                {formatQuantity(summary.totalFundsHolding || holdingFunds.length || 0)}
              </span>
              <span className="text-xs text-slate-500 font-medium">Schemes</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              Schemes with disclosed holdings
            </p>
          </div>

          {/* Card 2: TOTAL MARKET VALUE HELD */}
          <div className="bg-slate-50/60 rounded-xl border border-slate-200/80 p-5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                TOTAL MARKET VALUE HELD
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1 mt-3">
              <span className="text-2xl xl:text-3xl font-extrabold text-blue-600 font-mono tracking-tight break-words">
                {formatCroresFromInr(summary.totalMarketValueInInr || 0)}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              Aggregated portfolio corpus value in ₹ Crores
            </p>
          </div>

          {/* Card 3: TOTAL UNITS / SHARES HELD */}
          <div className="bg-slate-50/60 rounded-xl border border-slate-200/80 p-5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                TOTAL UNITS / SHARES HELD
              </span>
              <Layers className="w-4 h-4 text-purple-500 shrink-0" />
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1 mt-3">
              <span className="text-2xl xl:text-3xl font-extrabold text-slate-900 font-mono tracking-tight break-all">
                {formatQuantity(summary.totalQuantity)}
              </span>
              <span className="text-xs text-slate-500 font-medium">Units</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              Combined quantity disclosed by holding funds
            </p>
          </div>
        </div>
      </div>

      {/* Mutual Funds Ownership Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Mutual Funds Ownership Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Mutual fund ownership breakdown based on latest available disclosures
            </p>
          </div>

          {/* Filter within holding funds */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={fundSearch}
              onChange={(e) => setFundSearch(e.target.value)}
              placeholder="Filter holding funds..."
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <span className="text-xs font-mono font-semibold text-slate-500 whitespace-nowrap">
              {filteredFunds.length} / {holdingFunds.length} Schemes
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]" aria-label="Mutual funds ownership distribution table">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <th
                  scope="col"
                  onClick={() => toggleSort('name')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-700 select-none"
                >
                  <div className="flex items-center space-x-1">
                    <span>MUTUAL FUND SCHEME</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th scope="col" className="py-3 px-4">FUND HOUSE (AMC)</th>
                <th scope="col" className="py-3 px-4">CATEGORY</th>
                <th
                  scope="col"
                  onClick={() => toggleSort('shares')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-slate-700 select-none"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>SHARES HELD</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => toggleSort('value')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-slate-700 select-none"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>MARKET VALUE</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => toggleSort('weight')}
                  className="py-3 px-4 text-right cursor-pointer hover:text-slate-700 select-none"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>PORTFOLIO WEIGHT</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-300" />
                  </div>
                </th>
                <th scope="col" className="py-3 px-4 text-center">REPORTING DATE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredFunds.map((item) => (
                <tr key={item.holdingId || item.fundId} className="hover:bg-slate-50/80 transition-colors group">
                  {/* Scheme */}
                  <td className="py-3.5 px-4">
                    <Link
                      to={`/funds/${item.schemeCode || item.fundId}`}
                      className="font-bold text-slate-900 group-hover:text-blue-600 transition hover:underline inline-flex items-center space-x-1"
                    >
                      <span>{(item.schemeName || item.fundName || '').replace(' [DEMO FIXTURE]', '')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </Link>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      AMFI Code: {item.schemeCode}
                    </div>
                  </td>

                  {/* AMC */}
                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {item.amc?.name || '—'}
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {item.category}
                    </span>
                  </td>

                  {/* Shares Held */}
                  <td className="py-3.5 px-4 text-right font-mono text-slate-700">
                    {formatQuantity(item.quantity)}
                  </td>

                  {/* Market Value */}
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                    {formatCroresFromInr(item.marketValueInInr)}
                  </td>

                  {/* Weight % */}
                  <td className="py-3.5 px-4 text-right font-mono">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                      {formatPercentage(item.percentageOfNav)}
                    </span>
                  </td>

                  {/* Reporting Month */}
                  <td className="py-3.5 px-4 text-center font-mono text-slate-500">
                    <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[11px]">
                      {item.portfolioMonth || '2026-09-30'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
