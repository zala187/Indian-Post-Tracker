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
  Coins,
  ChevronRight,
} from 'lucide-react';
import api from '../api/client';
import { useFreshness } from '../context/FreshnessContext';
import { TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import Pagination from '../components/Pagination';
import { AssetTypeBadge } from '../components/StatusBadge';
import { formatCroresFromInr, formatQuantity } from '../utils/formatters';

export default function StockExplorer() {
  const navigate = useNavigate();
  const { freshness } = useFreshness();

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
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/90 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Stock Cross-Holdings Explorer
            </h1>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-200 uppercase font-mono tracking-wider">
              Ownership Intelligence
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
            Search underlying equities and instruments to analyze which Indian mutual fund schemes and families hold each stock.
          </p>
        </div>

        {/* Global Summary Badge */}
        <div className="flex items-center space-x-3 bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
              TOTAL SECURITIES
            </span>
            <span className="text-lg font-extrabold text-slate-900 font-mono">
              {pagination.total || 0}
            </span>
          </div>
          <div className="h-7 w-px bg-slate-200"></div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
              VERIFIED PORTFOLIOS
            </span>
            <span className="text-lg font-extrabold text-blue-600 font-mono">
              {freshness.totalVerifiedUniverse !== null && freshness.totalVerifiedUniverse !== undefined
                ? `${Number(freshness.totalVerifiedUniverse).toLocaleString('en-IN')} Schemes`
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by stock name, NSE ticker (e.g. HDFCBANK, RELIANCE), ISIN, or sector..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-slate-50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort By Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSortBy(nextSort);
                setSortOrder(nextSort === 'name' ? 'asc' : 'desc');
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="funds_count">Most Schemes Holding</option>
              <option value="market_value">Total Market Value</option>
              <option value="name">Security Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Asset Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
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
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                assetType === type.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <TableSkeleton rows={10} cols={6} />
      ) : error ? (
        <ErrorMessage
          title="Failed to Load Securities"
          message={error}
          onRetry={loadSecurities}
        />
      ) : securities.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No Securities Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No securities match your current search "{searchQuery}" and filter criteria.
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
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  <th scope="col" className="py-3 px-4">SECURITY / INSTRUMENT</th>
                  <th scope="col" className="py-3 px-4 font-mono">ISIN</th>
                  <th scope="col" className="py-3 px-3 text-center">ASSET TYPE</th>
                  <th scope="col" className="py-3 px-4 text-center">HOLDING SCHEMES</th>
                  <th scope="col" className="py-3 px-4 text-right">TOTAL MARKET VALUE</th>
                  <th scope="col" className="py-3 px-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {securities.map((sec) => (
                  <tr
                    key={sec.id}
                    onClick={() => navigate(`/securities/${sec.isin}`)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                  >
                    {/* Security Name & Ticker */}
                    <td className="py-3.5 px-4 max-w-sm">
                      <div className="font-bold text-slate-900 group-hover:text-blue-600 transition flex items-center space-x-1.5 text-sm">
                        <span>{sec.name}</span>
                        {sec.ticker && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            {sec.ticker}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                        {sec.sector ? (
                          <span>Sector: <strong className="text-slate-700">{sec.sector}</strong></span>
                        ) : (
                          <span className="text-slate-400 italic">Sector: Details pending</span>
                        )}
                      </div>
                    </td>

                    {/* ISIN */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                      {sec.isin}
                    </td>

                    {/* Asset Type */}
                    <td className="py-3.5 px-3 text-center">
                      <AssetTypeBadge type={sec.assetType} />
                    </td>

                    {/* Holding Schemes Count */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full font-mono font-bold text-xs bg-slate-100 text-slate-800 border border-slate-200">
                        <Building2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{sec.fundsCount || 0}</span>
                        <span className="text-[10px] text-slate-400 font-medium font-sans">schemes</span>
                      </span>
                    </td>

                    {/* Total Market Value */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatCroresFromInr(sec.totalMarketValueInInr)}
                    </td>

                    {/* Action link */}
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/securities/${sec.isin}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-semibold text-xs transition shadow-2xs"
                      >
                        <span>Cross-Holdings</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-slate-200 px-4 py-3 bg-slate-50/60">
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
