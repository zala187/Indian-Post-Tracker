import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Building2,
  TrendingUp,
  Layers,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import api from '../api/client';
import { TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import Pagination from '../components/Pagination';
import { AssetTypeBadge } from '../components/StatusBadge';
import { formatCroresFromInr, formatQuantity } from '../utils/formatters';

export default function StockExplorer() {
  const navigate = useNavigate();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [assetType, setAssetType] = useState('EQUITY');
  const [sortBy, setSortBy] = useState('funds_count');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const limit = 25;

  // Data & loading state
  const [securities, setSecurities] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 25,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce search query input (350ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Load securities
  const loadSecurities = useCallback(() => {
    setLoading(true);
    setError(null);

    const params = {
      page,
      limit,
      sort_by: sortBy,
      sort_order: sortOrder,
    };

    if (debouncedSearch.trim()) {
      params.search = debouncedSearch.trim();
    }
    if (assetType && assetType !== 'ALL') {
      params.asset_type = assetType;
    }

    api.getSecurities(params)
      .then((res) => {
        setSecurities(res.data || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load securities');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [debouncedSearch, assetType, sortBy, sortOrder, page, limit]);

  useEffect(() => {
    loadSecurities();
  }, [loadSecurities]);

  return (
    <div className="max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Cross-Holding Intelligence
            </span>
            <span className="text-xs text-slate-400 font-medium font-mono">
              Statutory Disclosures as of 30 Sep 2026
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1.5">
            Stock Cross-Holdings Explorer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Analyze institutional mutual fund ownership, aggregated corpus values, and multi-scheme holdings across Indian equities and fixed income securities.
          </p>
        </div>

        {/* Global Stats Counter */}
        <div className="flex items-center space-x-3 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
          <div className="text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
              TOTAL SECURITIES
            </span>
            <span className="text-xl font-extrabold text-slate-900 font-mono">
              {pagination.total || 0}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200"></div>
          <div className="text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
              VERIFIED PORTFOLIOS
            </span>
            <span className="text-xl font-extrabold text-blue-600 font-mono">
              15 Schemes
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by stock name, NSE ticker (e.g. HDFCBANK, RELIANCE), ISIN, or sector..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort By Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="funds_count">Most Schemes Holding</option>
              <option value="market_value">Total Market Value</option>
              <option value="name">Security Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Asset Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-400 font-medium mr-1.5">Asset Type:</span>
          {[
            { id: 'EQUITY', label: 'Equities (Common Stocks)' },
            { id: 'DEBT', label: 'Debt & Bonds' },
            { id: 'CASH_EQUIVALENT', label: 'Cash & TREPS' },
            { id: 'MUTUAL_FUND_UNIT', label: 'Fund of Funds' },
            { id: 'ALL', label: 'All Securities' },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => {
                setAssetType(type.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                assetType === type.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <TableSkeleton rows={10} />
      ) : error ? (
        <ErrorMessage
          title="Failed to Load Securities"
          message={error}
          onRetry={loadSecurities}
        />
      ) : securities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Securities Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No securities match your current search "{searchQuery}" and filter criteria. Try clearing search filters or selecting "All Securities".
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setAssetType('ALL');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  <th scope="col" className="py-3.5 px-5">SECURITY / INSTRUMENT</th>
                  <th scope="col" className="py-3.5 px-4">ISIN & DETAILS</th>
                  <th scope="col" className="py-3.5 px-4">ASSET TYPE</th>
                  <th scope="col" className="py-3.5 px-4 text-center">HOLDING SCHEMES</th>
                  <th scope="col" className="py-3.5 px-4 text-right">TOTAL MARKET VALUE</th>
                  <th scope="col" className="py-3.5 px-5 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {securities.map((sec) => (
                  <tr
                    key={sec.id}
                    onClick={() => navigate(`/securities/${sec.isin}`)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    {/* Security Name & Ticker */}
                    <td className="py-4 px-5">
                      <div className="flex items-start space-x-2">
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-blue-600 transition flex items-center space-x-1.5">
                            <span>{sec.name}</span>
                            {sec.ticker && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                {sec.ticker}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                            {sec.sector ? (
                              <span>Sector: <strong className="text-slate-700">{sec.sector}</strong></span>
                            ) : (
                              <span className="text-slate-400 italic">Sector: Sector details pending</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* ISIN & Market Cap */}
                    <td className="py-4 px-4 font-mono">
                      <div className="font-semibold text-slate-800">{sec.isin}</div>
                      <div className="text-[10px] text-slate-400 font-sans mt-0.5">
                        {sec.marketCapCategory ? (
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                            {sec.marketCapCategory}
                          </span>
                        ) : (
                          <span className="text-slate-400">Market Cap: Uncategorized</span>
                        )}
                      </div>
                    </td>

                    {/* Asset Type */}
                    <td className="py-4 px-4">
                      <AssetTypeBadge assetType={sec.assetType} />
                    </td>

                    {/* Holding Schemes Count */}
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full font-mono font-bold text-xs bg-slate-100 text-slate-800 border border-slate-200">
                        <Building2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{sec.fundsCount || 0}</span>
                        <span className="text-[10px] text-slate-400 font-medium font-sans">schemes</span>
                      </span>
                    </td>

                    {/* Total Market Value */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatCroresFromInr(sec.totalMarketValueInInr)}
                    </td>

                    {/* Action link */}
                    <td className="py-4 px-5 text-right">
                      <Link
                        to={`/securities/${sec.isin}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:text-blue-700 group-hover:underline"
                      >
                        <span>Cross-Holdings</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-slate-200/80 px-4 py-3">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={pagination.limit}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
