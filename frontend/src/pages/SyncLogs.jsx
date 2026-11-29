import React, { useState, useEffect, useMemo } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  RotateCw,
  XCircle,
  ShieldAlert,
  Info,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
  Lock,
  Timer,
  Calendar,
  Database,
  ArrowUpDown,
  Search,
} from 'lucide-react';
import api from '../api/client';
import { CardSkeleton, TableSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import { SyncStatusBadge } from '../components/StatusBadge';
import { formatQuantity, formatDisplayDate } from '../utils/formatters';

export default function SyncLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, SUCCESS, FAILED, CANDIDATES
  const [executionTypeFilter, setExecutionTypeFilter] = useState('ALL'); // ALL, PRODUCTION, DRY_RUN
  const [amcFilter, setAmcFilter] = useState('');
  const [amcs, setAmcs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [totalPages, setTotalPages] = useState(1);

  // Retry modal/panel state
  const [retryLoading, setRetryLoading] = useState(false);
  const [retryResult, setRetryResult] = useState(null);
  const [showRetryModal, setShowRetryModal] = useState(false);

  // Administrative Authentication state (strictly volatile in-memory)
  const [authToken, setAuthToken] = useState('');
  const [inputToken, setInputToken] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    api.getAmcs().then((res) => {
      if (res?.data) {
        setAmcs(res.data);
      }
    }).catch(() => {});
  }, []);

  const loadData = async (targetPage = page, targetLimit = pageSize) => {
    setLoading(true);
    setError(null);
    try {
      const [logsRes, summaryRes] = await Promise.all([
        api.getSyncLogs({
          page: targetPage,
          limit: targetLimit,
          status: statusFilter === 'ALL' || statusFilter === 'CANDIDATES' ? undefined : statusFilter,
          execution_type: executionTypeFilter === 'ALL' ? undefined : executionTypeFilter,
          amc: amcFilter || undefined,
          search: searchTerm.trim() || undefined,
        }),
        api.getSyncSummary().catch(() => null),
      ]);
      setLogs(logsRes.data || []);
      setTotal(logsRes.total || 0);
      setTotalPages(logsRes.totalPages || Math.max(1, Math.ceil((logsRes.total || 0) / targetLimit)));
      if (summaryRes?.data) {
        setSummary(summaryRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load batch sync history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [statusFilter, executionTypeFilter, amcFilter, searchTerm, pageSize]);

  useEffect(() => {
    loadData(page, pageSize);
  }, [page, pageSize, statusFilter, executionTypeFilter, amcFilter, searchTerm]);

  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
    setInputToken('');
    setAuthError(null);
  };

  const handleClearAuthToken = () => {
    setAuthToken('');
    setInputToken('');
    setAuthError(null);
  };

  const executeRetryWithToken = async (tokenToUse) => {
    const headers = tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : {};
    setRetryLoading(true);
    try {
      const res = await api.retrySync(headers);
      setRetryResult(res.data);
      setShowRetryModal(true);
      setShowAuthModal(false);
      setAuthError(null);
      await loadData();
    } catch (err) {
      if (
        err.statusCode === 401 ||
        err.statusCode === 403 ||
        err.code === 'UNAUTHORIZED_ACCESS' ||
        err.code === 'INVALID_CREDENTIALS' ||
        err.code === 'SERVER_AUTH_NOT_CONFIGURED'
      ) {
        setAuthToken('');
        setInputToken('');
        setAuthError(err.message || 'Administrative compliance authorization required to execute sync retry.');
        setShowAuthModal(true);
      } else {
        setRetryResult({
          success: false,
          status: 'FAILED',
          message: err.message || 'Failed to evaluate retry action',
        });
        setShowRetryModal(true);
      }
    } finally {
      setRetryLoading(false);
    }
  };

  const handleRetry = async () => {
    const token = authToken;
    if (!token) {
      setAuthError(null);
      setShowAuthModal(true);
      return;
    }
    await executeRetryWithToken(token);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const cleanToken = inputToken.trim();
    if (!cleanToken) return;
    setAuthToken(cleanToken);
    setInputToken('');
    await executeRetryWithToken(cleanToken);
  };

  // Top metric calculations (authentic summary values only; no synthetic fallbacks)
  const totalProcessedFunds = summary?.totalFundsProcessed ?? null;
  const successfulRecords = summary?.successfullyUpdatedFunds ?? null;
  const failedRecordsCount = summary?.failedFundsCount ?? (summary?.failedCandidates ? summary.failedCandidates.length : null);
  const holdingsProcessedCount = summary?.totalHoldingsProcessed ?? null;
  const reconciledPercent =
    totalProcessedFunds && successfulRecords !== null
      ? `${Math.round((successfulRecords / totalProcessedFunds) * 100)}% reconciled`
      : 'Reconciled filings';

  // Average execution duration calculation
  const executionDurationDisplay = useMemo(() => {
    if (logs && logs.length > 0) {
      const validTimes = logs.map((l) => l.executionTimeMs).filter((t) => typeof t === 'number' && t > 0);
      if (validTimes.length > 0) {
        const avg = Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length);
        if (avg >= 1000) return `${(avg / 1000).toFixed(2)}s`;
        return `${avg} ms`;
      }
    }
    return '—';
  }, [logs]);

  // Backend already filters by status, execution_type, amc, and search across all pages
  const filteredLogs = logs;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/90 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Monthly Sync Logs
            </h1>
            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200 uppercase font-mono tracking-wider">
              Statutory Audit Trail
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1">
            Audit history of statutory monthly AMC portfolio filings, automated ingestion runs, candidate reconciliation logs, and execution duration.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {authToken && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Token in Session</span>
              <button
                onClick={handleClearAuthToken}
                className="ml-1 text-slate-400 hover:text-rose-600 font-bold px-1 rounded transition"
                title="Clear compliance token"
              >
                ✕
              </button>
            </div>
          )}

          <button
            onClick={handleRetry}
            disabled={retryLoading}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shadow-xs"
            title="Evaluate failed candidate funds against official source registry"
          >
            <RotateCw className={`w-3.5 h-3.5 ${retryLoading ? 'animate-spin' : ''}`} />
            <span>Retry Failed Funds</span>
          </button>

          <button
            onClick={() => loadData(page, pageSize)}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Top Seven Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* Metric 1: Last Sync */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            LAST SYNC
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-slate-900 font-mono truncate" title={summary?.latestBatchFormatted}>
              {summary?.latestBatchFormatted ? summary.latestBatchFormatted.split(',')[0] : '—'}
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">
              {summary?.latestBatchFormatted ? (summary.latestBatchFormatted.split(',')[1] || '').trim() : '—'}
            </span>
          </div>
        </div>

        {/* Metric 2: Reporting Month */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            REPORTING MONTH
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-blue-700 font-mono truncate">
              {summary?.portfolioReportingMonthFormatted || '—'}
            </div>
            <span className="text-[10px] text-blue-600 block">
              Statutory Period
            </span>
          </div>
        </div>

        {/* Metric 3: Total Processed */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            TOTAL PROCESSED
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">
              {totalProcessedFunds !== null ? formatQuantity(totalProcessedFunds) : '—'}
            </div>
            <span className="text-[10px] text-slate-400 block">
              Schemes audited
            </span>
          </div>
        </div>

        {/* Metric 4: Successful Records */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            SUCCESSFUL
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-emerald-600 font-mono">
              {successfulRecords !== null ? formatQuantity(successfulRecords) : '—'}
            </div>
            <span className="text-[10px] text-emerald-700 block">
              {reconciledPercent}
            </span>
          </div>
        </div>

        {/* Metric 5: Failed Records */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            FAILED / EXCLUDED
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-rose-600 font-mono">
              {failedRecordsCount !== null ? formatQuantity(failedRecordsCount) : '—'}
            </div>
            <span className="text-[10px] text-rose-600 block">
              Excluded candidates
            </span>
          </div>
        </div>

        {/* Metric 6: Holdings Processed */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            HOLDINGS PROCESSED
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-purple-700 font-mono">
              {holdingsProcessedCount !== null ? formatQuantity(holdingsProcessedCount) : '—'}
            </div>
            <span className="text-[10px] text-slate-400 block">
              Verified positions
            </span>
          </div>
        </div>

        {/* Metric 7: Execution Duration */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            EXEC DURATION
          </span>
          <div className="mt-2">
            <div className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">
              {executionDurationDisplay}
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">
              Avg per batch
            </span>
          </div>
        </div>
      </div>

      {/* 3. Controls & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by scheme name, AMFI code, batch ID or source filename..."
              className="w-full pl-9 pr-8 py-1.5 rounded-lg border border-slate-200 text-xs placeholder-slate-400 focus:outline-none focus:border-blue-500 bg-slate-50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* AMC Filter */}
          <div className="w-full md:w-56">
            <select
              aria-label="Filter by AMC"
              value={amcFilter}
              onChange={(e) => setAmcFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-medium transition"
            >
              <option value="">All AMCs</option>
              {amcs.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Execution Environment Selector: Production vs Dry Run */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500 font-medium">Execution:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setExecutionTypeFilter('ALL')}
                className={`px-2.5 py-1 rounded-md transition ${
                  executionTypeFilter === 'ALL'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setExecutionTypeFilter('PRODUCTION')}
                className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 ${
                  executionTypeFilter === 'PRODUCTION'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Production</span>
              </button>
              <button
                type="button"
                onClick={() => setExecutionTypeFilter('DRY_RUN')}
                className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 ${
                  executionTypeFilter === 'DRY_RUN'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Dry Run</span>
              </button>
            </div>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex items-center space-x-2 border-t border-slate-100 pt-2.5 overflow-x-auto text-xs font-semibold">
          {[
            {
              id: 'ALL',
              label: `All Batches (${total > logs.length ? `${logs.length} of ${total.toLocaleString('en-IN')}` : logs.length})`,
            },
            { id: 'SUCCESS', label: 'Successful Ingestions' },
            {
              id: 'CANDIDATES',
              label: `Failed Candidates Audit (${failedRecordsCount !== null ? failedRecordsCount : '—'})`,
            },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error state */}
      {error && <ErrorMessage title="Failed to load sync logs" message={error} onRetry={loadData} />}

      {/* 4. Main Tables */}
      {statusFilter === 'CANDIDATES' ? (
        /* Dedicated Failed Candidates Audit Table */
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {(summary?.failedCandidates?.length ?? failedRecordsCount ?? 0)} Failed Candidate Schemes — Excluded from Active Tracker
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Each candidate was audited against statutory SEBI requirements. Zero unverified records were admitted.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              0 Imported / {(summary?.failedCandidates?.length ?? failedRecordsCount ?? 0)} Excluded
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[850px]" aria-label="Failed candidates table">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                  <th scope="col" className="py-3 px-4">#</th>
                  <th scope="col" className="py-3 px-4">CANDIDATE SCHEME</th>
                  <th scope="col" className="py-3 px-4">AMC</th>
                  <th scope="col" className="py-3 px-4">SOURCE DISCLOSURE</th>
                  <th scope="col" className="py-3 px-4">REJECTION STAGE</th>
                  <th scope="col" className="py-3 px-4">SPECIFIC AUDIT REASON</th>
                  <th scope="col" className="py-3 px-4 text-center">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {(summary?.failedCandidates || []).map((cand, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {cand.candidateName}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {cand.amcName}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      <div>{cand.sourceFile}</div>
                      <span className="text-blue-600 font-semibold">Sheet: {cand.sourceSheet}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        {cand.rejectionStage}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-sm text-slate-600 text-[11px] leading-relaxed">
                      {cand.rejectionReason}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        EXCLUDED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Professional Sync History Table */
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          {loading ? (
            <TableSkeleton rows={8} cols={8} />
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">No sync logs recorded</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No batch ingestion records match the selected filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px] xl:min-w-0" aria-label="Batch sync logs table">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                    <th scope="col" className="py-3 pl-3 pr-1.5 whitespace-nowrap">BATCH</th>
                    <th scope="col" className="py-3 px-1.5 whitespace-nowrap">EXEC DATE</th>
                    <th scope="col" className="py-3 px-1.5 whitespace-nowrap">PERIOD</th>
                    <th scope="col" className="py-3 px-1.5 text-center whitespace-nowrap">MODE</th>
                    <th scope="col" className="py-3 px-1.5 text-center whitespace-nowrap">STATUS</th>
                    <th scope="col" className="py-3 px-2">SCHEME</th>
                    <th scope="col" className="py-3 px-1.5 text-right whitespace-nowrap">HOLDINGS</th>
                    <th scope="col" className="py-3 px-1.5 text-center whitespace-nowrap">FAILED</th>
                    <th scope="col" className="py-3 px-1.5 text-right whitespace-nowrap">DUR</th>
                    <th scope="col" className="py-3 px-2">ERROR / DETAILS</th>
                    <th scope="col" className="py-3 pl-1.5 pr-3 text-right whitespace-nowrap">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredLogs.map((log) => {
                    const isDryRun = (log.syncType || '').includes('DRY') || (log.syncType || '').includes('TEST');
                    const isFailedRow = log.status === 'FAILED' || log.status === 'NO_SOURCE';
                    const durationStr = log.executionTimeMs
                      ? (log.executionTimeMs >= 1000 ? `${(log.executionTimeMs / 1000).toFixed(2)}s` : `${log.executionTimeMs}ms`)
                      : '—';

                    return (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Batch ID */}
                        <td className="py-2.5 pl-3 pr-1.5 font-mono font-bold text-slate-900 whitespace-nowrap text-[11px]">
                          #{log.id}
                        </td>

                        {/* Execution Date */}
                        <td className="py-2.5 px-1.5 font-mono text-slate-600 text-[10.5px] whitespace-nowrap">
                          {log.startedAt ? (
                            <>
                              <div>{log.startedAt.slice(0, 10)}</div>
                              <div className="text-[9.5px] text-slate-400">{log.startedAt.slice(11, 19)}</div>
                            </>
                          ) : (
                            '—'
                          )}
                        </td>

                        {/* Reporting Period */}
                        <td className="py-2.5 px-1.5 font-mono text-slate-700 text-[10.5px] whitespace-nowrap">
                          {log.portfolioMonth ? log.portfolioMonth.slice(0, 10) : '—'}
                        </td>

                        {/* Execution Type: Production vs Dry Run */}
                        <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
                          {isDryRun ? (
                            <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300">
                              DRY RUN
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-300">
                              PROD
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
                          <SyncStatusBadge status={log.status} />
                        </td>

                        {/* Processed Schemes */}
                        <td className="py-2.5 px-2 max-w-[150px]">
                          <div className="font-bold text-slate-900 text-[11.5px] leading-snug line-clamp-2">
                            {log.fundName || (log.schemeCode ? `Scheme ${log.schemeCode}` : 'Batch Cohort Run')}
                          </div>
                          <div className="text-[9.5px] text-slate-400 font-mono mt-0.5">
                            {log.schemeCode ? `AMFI: ${log.schemeCode}` : 'Cohort Ingestion'}
                          </div>
                        </td>

                        {/* Holdings Inserted */}
                        <td className="py-2.5 px-1.5 text-right font-mono font-bold text-slate-900 text-[11px] whitespace-nowrap">
                          {log.recordsProcessed ? formatQuantity(log.recordsProcessed) : '0'}
                        </td>

                        {/* Failed Schemes Count */}
                        <td className="py-2.5 px-1.5 text-center font-mono whitespace-nowrap">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isFailedRow
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'text-slate-400'
                            }`}
                          >
                            {isFailedRow ? 1 : 0}
                          </span>
                        </td>

                        {/* Execution Duration */}
                        <td className="py-2.5 px-1.5 text-right font-mono text-slate-500 text-[10.5px] whitespace-nowrap">
                          {durationStr}
                        </td>

                        {/* Error / Audit Details */}
                        <td className="py-2.5 px-2 max-w-[165px] text-[10.5px] text-slate-600 break-words">
                          {log.errorMessage ? (
                            <span
                              className={`${isFailedRow ? 'text-rose-700 font-medium' : 'text-slate-600'} line-clamp-3 break-all`}
                              title={log.errorMessage}
                            >
                              {log.errorMessage}
                            </span>
                          ) : (
                            <span className="text-slate-500 truncate block" title={log.source}>
                              {log.source || 'Verified against statutory workbook'}
                            </span>
                          )}
                        </td>

                        {/* Retry Action */}
                        <td className="py-2.5 pl-1.5 pr-3 text-right whitespace-nowrap">
                          {isFailedRow ? (
                            <button
                              type="button"
                              onClick={handleRetry}
                              className="px-2 py-1 rounded bg-slate-900 hover:bg-blue-600 text-white text-[10px] font-semibold transition"
                              title="Retry ingestion for this failed batch"
                            >
                              Retry
                            </button>
                          ) : (
                            <span className="text-slate-300 font-mono text-[11px]" title="No retry required for succeeded batch">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <div className="flex items-center space-x-3">
                  <span>
                    Showing{' '}
                    <strong className="text-slate-900">
                      {total === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}
                    </strong>{' '}
                    of <strong className="text-slate-900">{total.toLocaleString('en-IN')}</strong> batch execution records
                  </span>
                  <select
                    aria-label="Rows per page"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="bg-white border border-slate-200 rounded-md px-2 py-1 text-[11px] font-mono text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[11px] text-slate-500 mr-1">
                    Page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1 || loading}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold text-slate-700 transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages || loading}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold text-slate-700 transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Admin Authorization Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Compliance Authorization</h3>
              </div>
              <button onClick={handleCloseAuthModal} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Batch sync mutation is protected by administrative compliance controls. Please enter your session authorization token to proceed.
            </p>

            {authError && (
              <div className="p-3 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-200 text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3 pt-1">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Authorization Bearer Token
                </label>
                <input
                  type="password"
                  value={inputToken}
                  onChange={(e) => setInputToken(e.target.value)}
                  placeholder="Enter administrator bearer token..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseAuthModal}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!inputToken.trim()}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
                >
                  Authorize & Run
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Retry Result Modal */}
      {showRetryModal && retryResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Retry Evaluation Summary</h3>
              </div>
              <button onClick={() => setShowRetryModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block font-mono text-[10px]">VERDICT:</span>
                <span className="font-bold text-white text-sm">{retryResult.status || 'COMPLETED'}</span>
                <p className="text-slate-300 mt-1">{retryResult.message}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowRetryModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
