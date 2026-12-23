import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  FileText,
  ExternalLink,
  Lock,
  ArrowRight,
  RefreshCw,
  Search,
  Eye,
  Send,
  Database,
  UserCheck,
} from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { TableSkeleton, CardSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';

export default function MetadataApproval() {
  const [token, setToken] = useState(() => {
    localStorage.removeItem('compliance_auth_token');
    return sessionStorage.getItem('compliance_auth_token') || '';
  });
  const [savedToken, setSavedToken] = useState(() => sessionStorage.getItem('compliance_auth_token') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingRecords, setPendingRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'detail'
  const [queueFilter, setQueueFilter] = useState('ALL'); // 'ALL' | 'VERIFIED_AWAITING_HUMAN_APPROVAL' | 'HOLD_SOURCE_CONFLICT' | 'REJECT_MISMATCH_DETECTED'
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionSuccess, setActionSuccess] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [executingAction, setExecutingAction] = useState(false);
  const [dryRunResult, setDryRunResult] = useState(null);

  const getBucket = (r) => r?.verificationClassification?.bucket || 'VERIFIED_AWAITING_HUMAN_APPROVAL';
  const bucketCounts = {
    ALL: pendingRecords.length,
    VERIFIED_AWAITING_HUMAN_APPROVAL: pendingRecords.filter((r) => getBucket(r) === 'VERIFIED_AWAITING_HUMAN_APPROVAL').length,
    HOLD_SOURCE_CONFLICT: pendingRecords.filter((r) => getBucket(r) === 'HOLD_SOURCE_CONFLICT').length,
    REJECT_MISMATCH_DETECTED: pendingRecords.filter((r) => getBucket(r) === 'REJECT_MISMATCH_DETECTED').length,
  };
  const filteredPendingRecords = queueFilter === 'ALL'
    ? pendingRecords
    : pendingRecords.filter((r) => getBucket(r) === queueFilter);

  const authHeaders = savedToken ? { Authorization: `Bearer ${savedToken}` } : {};

  const handleSaveToken = (e) => {
    e.preventDefault();
    const trimmed = token.trim();
    localStorage.removeItem('compliance_auth_token');
    if (!trimmed) {
      sessionStorage.removeItem('compliance_auth_token');
      setSavedToken('');
      setPendingRecords([]);
      setSelectedRecord(null);
      setActiveTab('list');
      setActionSuccess('Compliance credentials cleared.');
      setTimeout(() => setActionSuccess(null), 3000);
      return;
    }
    sessionStorage.setItem('compliance_auth_token', trimmed);
    setSavedToken(trimmed);
    setActionSuccess('Compliance credentials configured for this session.');
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const fetchPending = async () => {
    if (!savedToken) {
      setError({ message: 'Authentication required. Enter verified compliance token to load pending staging records.' });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPendingMetadata(authHeaders);
      setPendingRecords(res?.data?.records || []);
    } catch (err) {
      setError(err);
      setPendingRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (savedToken) {
      fetchPending();
    }
  }, [savedToken]);

  const handleSelectRecord = async (id) => {
    setDetailLoading(true);
    setActionError(null);
    setActionSuccess(null);
    setDryRunResult(null);
    try {
      const res = await api.getMetadataReview(id, authHeaders);
      setSelectedRecord(res?.data);
      setActiveTab('detail');
    } catch (err) {
      setActionError(err.message || 'Failed to load record details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedRecord?.record?.id) return;
    setExecutingAction(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await api.approveMetadata(
        selectedRecord.record.id,
        { notes: reviewNotes || 'Human compliance approval confirmed.' },
        authHeaders
      );
      setActionSuccess(`Record ${selectedRecord.record.id} successfully APPROVED by compliance reviewer.`);
      // Reload review details
      handleSelectRecord(selectedRecord.record.id);
      fetchPending();
    } catch (err) {
      setActionError(err.message || 'Approval failed.');
    } finally {
      setExecutingAction(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRecord?.record?.id) return;
    const reason = reviewNotes.trim();
    if (!reason) {
      setActionError('Please enter a rejection reason in Review Notes before rejecting.');
      return;
    }
    setExecutingAction(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      await api.rejectMetadata(
        selectedRecord.record.id,
        { reason },
        authHeaders
      );
      setActionSuccess(`Record ${selectedRecord.record.id} REJECTED by compliance reviewer.`);
      handleSelectRecord(selectedRecord.record.id);
      fetchPending();
    } catch (err) {
      setActionError(err.message || 'Rejection failed.');
    } finally {
      setExecutingAction(false);
    }
  };

  const handleDryRun = async () => {
    if (!selectedRecord?.record?.id) return;
    setExecutingAction(true);
    setActionError(null);
    setActionSuccess(null);
    setDryRunResult(null);
    try {
      const res = await api.promoteMetadata(
        selectedRecord.record.id,
        { dryRun: true },
        authHeaders
      );
      setDryRunResult(res?.data);
      setActionSuccess('Dry-run completed successfully. All 7 gates verified.');
    } catch (err) {
      setActionError(`Dry run failed: ${err.message}`);
    } finally {
      setExecutingAction(false);
    }
  };

  const handlePromote = async () => {
    if (!selectedRecord?.record?.id) return;
    const confirm = window.confirm(
      `Confirm Production Promotion:\n\nTarget Scheme: ${selectedRecord.record.schemeName} (${selectedRecord.record.schemeCode})\nStaging Record: ${selectedRecord.record.id}\n\nExecute atomic update to mutual_funds table?`
    );
    if (!confirm) return;

    setExecutingAction(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await api.promoteMetadata(
        selectedRecord.record.id,
        { dryRun: false },
        authHeaders
      );
      setActionSuccess(`SUCCESS: Record ${selectedRecord.record.id} permanently PROMOTED to production! Audit Log ID: ${res?.data?.auditLogId}`);
      handleSelectRecord(selectedRecord.record.id);
      fetchPending();
    } catch (err) {
      setActionError(`Promotion rejected by safety gate: ${err.message}`);
    } finally {
      setExecutingAction(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Statutory Metadata Approval & Promotion
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Human-controlled compliance gateway enforcing 7 statutory safety gates before production promotion.
          </p>
        </div>

        {/* Auth Credentials Header Box */}
        <form onSubmit={handleSaveToken} className="flex items-center gap-2">
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="password"
              placeholder="Compliance API Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none w-56"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
          >
            Authenticate
          </button>
        </form>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('list')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'list'
              ? 'border-indigo-600 text-indigo-600 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Pending Review Queue ({pendingRecords.length})
        </button>
        {selectedRecord && (
          <button
            onClick={() => setActiveTab('detail')}
            className={`pb-3 border-b-2 transition ${
              activeTab === 'detail'
                ? 'border-indigo-600 text-indigo-600 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Review Record: {selectedRecord?.record?.id}
          </button>
        )}
      </div>

      {/* View: Pending List */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Staged Records Awaiting Human Sign-Off
            </h2>
            <button
              onClick={fetchPending}
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Queue</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: `All Pending (${bucketCounts.ALL})` },
              { id: 'VERIFIED_AWAITING_HUMAN_APPROVAL', label: `Approve-Ready (${bucketCounts.VERIFIED_AWAITING_HUMAN_APPROVAL})` },
              { id: 'HOLD_SOURCE_CONFLICT', label: `HOLD Source Conflict (${bucketCounts.HOLD_SOURCE_CONFLICT})` },
              { id: 'REJECT_MISMATCH_DETECTED', label: `Reject Mismatch (${bucketCounts.REJECT_MISMATCH_DETECTED})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQueueFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  queueFilter === tab.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <TableSkeleton rows={4} cols={5} />
          ) : error ? (
            <ErrorMessage
              message={error.message || 'Failed to load pending records'}
              onRetry={fetchPending}
            />
          ) : filteredPendingRecords.length === 0 ? (
            <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-900">Queue is Clear</p>
              <p className="text-xs text-slate-500 mt-1">
                No staging records match the selected classification filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Staging ID</th>
                    <th className="py-3 px-4">Scheme Code / Name</th>
                    <th className="py-3 px-4">AMC</th>
                    <th className="py-3 px-4">Proposed Manager</th>
                    <th className="py-3 px-4">Proposed Exit Load</th>
                    <th className="py-3 px-4">DB Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPendingRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                        {r.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{r.schemeName}</div>
                        <div className="text-[11px] font-mono text-slate-400">AMFI: {r.schemeCode} • {r.planType} / {r.optionType}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">
                        {r.dbStatus?.amcName || r.amcCode}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-800">{r.proposedFundManager}</span>
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate" title={r.proposedExitLoad}>
                        {r.proposedExitLoad}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          r.dbStatus?.portfolioStatus === 'PORTFOLIO_VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {r.dbStatus?.portfolioStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleSelectRecord(r.id)}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs transition"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* View: Detailed Review & Action */}
      {activeTab === 'detail' && selectedRecord && (
        <div className="space-y-6">
          {detailLoading ? (
            <CardSkeleton />
          ) : (
            <>
              {/* Header Box */}
              <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-mono font-bold text-xs">
                      {selectedRecord.record.id}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-2">
                      {selectedRecord.record.schemeName}
                    </h2>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">
                      AMFI Code: {selectedRecord.record.schemeCode} • Plan: {selectedRecord.record.planType} • Option: {selectedRecord.record.optionType}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
                      selectedRecord.record.reviewStatus === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedRecord.record.reviewStatus === 'PROMOTED_TO_PRODUCTION'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {selectedRecord.record.reviewStatus}
                    </span>
                  </div>
                </div>

                {/* Side-by-Side Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                      CURRENT PRODUCTION DATABASE
                    </div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-400">Fund Manager: </span>
                        <span className="font-semibold text-slate-700">
                          {selectedRecord.dbFund?.currentFundManager || 'NULL (Unassigned)'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Exit Load: </span>
                        <span className="font-semibold text-slate-700">
                          {selectedRecord.dbFund?.currentExitLoad || 'NULL (Unassigned)'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Portfolio Status: </span>
                        <span className="font-mono font-bold text-emerald-700">
                          {selectedRecord.dbFund?.portfolioStatus || 'UNKNOWN'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-2">
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-700">
                      PROPOSED STATUTORY STAGED METADATA
                    </div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-indigo-500 font-medium">Fund Manager: </span>
                        <span className="font-bold text-slate-900">
                          {selectedRecord.record.proposedFundManager}
                        </span>
                      </div>
                      <div>
                        <span className="text-indigo-500 font-medium">Exit Load: </span>
                        <span className="font-bold text-slate-900">
                          {selectedRecord.record.proposedExitLoad}
                        </span>
                      </div>
                      <div>
                        <span className="text-indigo-500 font-medium">Controlling Reference: </span>
                        <span className="font-mono text-slate-700">
                          {selectedRecord.record.isAddendumOverride
                            ? selectedRecord.record.controllingAddendumRef
                            : 'Statutory Base SID'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Evidence Details */}
                <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                  <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Statutory Primary Evidence</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-600">
                    <div>
                      <span className="text-slate-400">Document Type: </span>
                      <span className="font-medium text-slate-800">{selectedRecord.record.documentType}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Document Dates: </span>
                      <span className="font-mono text-slate-800">
                        Pub: {selectedRecord.record.documentPublicationDate} | Eff: {selectedRecord.record.documentEffectiveDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Manager Page / Exit Load Page: </span>
                      <span className="font-mono text-slate-800">
                        Page {selectedRecord.record.managerPageNumber} / Page {selectedRecord.record.exitLoadPageNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Source Document Link: </span>
                      <a
                        href={selectedRecord.record.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline inline-flex items-center space-x-1 truncate max-w-xs"
                      >
                        <span className="truncate">{selectedRecord.record.sourceUrl}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-slate-400">Document Cryptographic SHA-256: </span>
                    <span className="font-mono text-[11px] text-slate-800 break-all bg-slate-100 px-2 py-0.5 rounded">
                      {selectedRecord.record.documentSha256}
                    </span>
                  </div>
                </div>

                {/* Dry Run Result Box if executed */}
                {dryRunResult && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs text-emerald-900">
                    <div className="font-bold flex items-center space-x-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>Dry-Run Pre-Flight Check: All 7 Gates PASSED</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                      <div>Gate 1 (Human Approval): {dryRunResult.gatesEvaluated?.gate1_explicitHumanApproval}</div>
                      <div>Gate 2 (Reviewer Auth): {dryRunResult.gatesEvaluated?.gate2_authenticatedReviewer}</div>
                      <div>Gate 3 (Exact Staging ID): {dryRunResult.gatesEvaluated?.gate3_exactStagingId}</div>
                      <div>Gate 4 (Portfolio Verified): {dryRunResult.gatesEvaluated?.gate4_portfolioVerifiedScheme}</div>
                      <div>Gate 5 (Primary Hash Match): {dryRunResult.gatesEvaluated?.gate5_validStatutorySourceHash}</div>
                      <div>Gate 6 (Freshness / Precedence): {dryRunResult.gatesEvaluated?.gate6_freshnessNoConflicts}</div>
                    </div>
                    <p className="text-[11px] text-emerald-700 italic">
                      Zero database rows modified during dry run. Ready for atomic production promotion.
                    </p>
                  </div>
                )}

                {/* Review Actions Panel */}
                <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="w-full md:w-1/2">
                    <input
                      type="text"
                      placeholder="Review notes / justification..."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
                    {/* Action 1: Approve */}
                    <button
                      onClick={handleApprove}
                      disabled={
                        executingAction ||
                        selectedRecord.record.reviewStatus === 'APPROVED' ||
                        selectedRecord.record.reviewStatus === 'PROMOTED_TO_PRODUCTION' ||
                        selectedRecord.record.verificationClassification?.bucket === 'HOLD_SOURCE_CONFLICT' ||
                        selectedRecord.record.verificationClassification?.bucket === 'REJECT_MISMATCH_DETECTED'
                      }
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-sm transition"
                    >
                      {selectedRecord.record.reviewStatus === 'APPROVED' ? 'Approved ✓' : 'Approve Record'}
                    </button>

                    {/* Action 1b: Reject */}
                    <button
                      onClick={handleReject}
                      disabled={executingAction || selectedRecord.record.reviewStatus === 'REJECTED' || selectedRecord.record.reviewStatus === 'PROMOTED_TO_PRODUCTION'}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-sm transition"
                    >
                      {selectedRecord.record.reviewStatus === 'REJECTED' ? 'Rejected' : 'Reject Record'}
                    </button>

                    {/* Action 2: Dry Run */}
                    <button
                      onClick={handleDryRun}
                      disabled={executingAction || selectedRecord.record.reviewStatus !== 'APPROVED'}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-sm transition"
                    >
                      Pre-Flight Dry Run
                    </button>

                    {/* Action 3: Promote */}
                    <button
                      onClick={handlePromote}
                      disabled={executingAction || selectedRecord.record.reviewStatus !== 'APPROVED'}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-sm transition"
                    >
                      Promote to DB
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
