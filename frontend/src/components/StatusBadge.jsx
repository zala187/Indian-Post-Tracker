import React from 'react';
import { CheckCircle2, HelpCircle, ShieldCheck, Calendar, Clock } from 'lucide-react';

export function PortfolioStatusBadge({ isVerified, month, disclosureDate, size = 'sm' }) {
  const displayMonth = month || disclosureDate || '30 Sep 2026';
  if (isVerified) {
    return (
      <span
        className={`inline-flex items-center space-x-1 font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded ${
          size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[10px]'
        }`}
        title="Statutory portfolio disclosure verified against official AMC filing"
      >
        <CheckCircle2 className={size === 'md' ? 'w-3.5 h-3.5 text-emerald-600' : 'w-2.5 h-2.5 text-emerald-600'} />
        <span>Portfolio Verified ({displayMonth})</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center space-x-1 font-medium bg-slate-100 text-slate-600 border border-slate-200 rounded ${
        size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[10px]'
      }`}
      title="Statutory monthly portfolio disclosure has not yet been ingested"
    >
      <HelpCircle className={size === 'md' ? 'w-3.5 h-3.5 text-slate-400' : 'w-2.5 h-2.5 text-slate-400'} />
      <span>Portfolio Unavailable</span>
    </span>
  );
}

export function AmfiMasterBadge({ size = 'sm' }) {
  return (
    <span
      className={`inline-flex items-center space-x-1 font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded ${
        size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-1.5 py-0.5 text-[10px]'
      }`}
      title="Registered AMFI Scheme Code & Master Record Verified"
    >
      <ShieldCheck className={size === 'md' ? 'w-3.5 h-3.5 text-blue-600' : 'w-2.5 h-2.5 text-blue-600'} />
      <span>AMFI Master Verified</span>
    </span>
  );
}

export function NavDateBadge({ date, size = 'sm' }) {
  if (!date) return null;
  const dateStr = typeof date === 'string' ? date.slice(0, 10) : date;
  return (
    <span
      className={`inline-flex items-center font-mono font-medium bg-blue-50/70 text-blue-700 border border-blue-200/80 rounded ${
        size === 'md' ? 'px-2.5 py-1 text-xs space-x-1.5' : 'px-1.5 py-0.5 text-[10px] space-x-1'
      }`}
      title="Official AMFI Daily NAV valuation date"
    >
      <Calendar className={size === 'md' ? 'w-3.5 h-3.5 text-blue-500' : 'w-2.5 h-2.5 text-blue-500'} />
      <span>NAV Date: {dateStr}</span>
    </span>
  );
}

export function AssetTypeBadge({ type }) {
  const styles = {
    EQUITY: 'bg-blue-50 text-blue-700 border-blue-200',
    DEBT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CASH_EQUIVALENT: 'bg-slate-100 text-slate-700 border-slate-200',
    MUTUAL_FUND_UNIT: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  const labels = {
    EQUITY: 'Equity / Stock',
    DEBT: 'Debt / Bond',
    CASH_EQUIVALENT: 'Cash Equivalent',
    MUTUAL_FUND_UNIT: 'Fund of Funds Unit',
  };

  const style = styles[type] || 'bg-slate-100 text-slate-600 border-slate-200';
  const label = labels[type] || type || 'Asset';

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${style}`}>
      {label}
    </span>
  );
}

export function SyncStatusBadge({ status }) {
  const styles = {
    SUCCESS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CORRECTED: 'bg-blue-50 text-blue-700 border-blue-200',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
    NO_SOURCE: 'bg-amber-50 text-amber-700 border-amber-200',
    SKIPPED: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const style = styles[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  const isOk = status === 'SUCCESS' || status === 'COMPLETED' || status === 'CORRECTED';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase border ${style}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isOk ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
      {status}
    </span>
  );
}

export function RiskBadge({ risk }) {
  if (!risk) return null;
  const lower = risk.toLowerCase();

  let color = 'bg-slate-100 text-slate-600 border-slate-200';
  let dotColor = 'bg-slate-400';

  if (lower.includes('very high')) {
    color = 'bg-rose-50 text-rose-700 border-rose-200';
    dotColor = 'bg-rose-500';
  } else if (lower.includes('high')) {
    color = 'bg-orange-50 text-orange-700 border-orange-200';
    dotColor = 'bg-orange-500';
  } else if (lower.includes('moderate')) {
    color = 'bg-amber-50 text-amber-700 border-amber-200';
    dotColor = 'bg-amber-500';
  } else if (lower.includes('low')) {
    color = 'bg-blue-50 text-blue-700 border-blue-200';
    dotColor = 'bg-blue-500';
  }

  return (
    <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></span>
      <span>{risk}</span>
    </span>
  );
}

export function PlanBadge({ plan, size = 'sm' }) {
  if (!plan) return null;
  const planStr = String(plan).trim();
  if (!planStr) return null;

  const lower = planStr.toLowerCase();
  const isDirect = lower.includes('direct');
  const isRegular = lower.includes('regular');

  const style = isDirect
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : isRegular
    ? 'bg-slate-100 text-slate-700 border-slate-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  const sizeClass = size === 'md' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded border ${style} ${sizeClass}`}
      title={`${planStr} Plan`}
    >
      {planStr}
    </span>
  );
}

export function OptionBadge({ option, size = 'sm' }) {
  if (!option) return null;
  const optionStr = String(option).trim();
  if (!optionStr) return null;

  const lower = optionStr.toLowerCase();
  const isGrowth = lower.includes('growth');
  const isIdcw = lower.includes('idcw') || lower.includes('div');

  const style = isGrowth
    ? 'bg-blue-50 text-blue-700 border-blue-200'
    : isIdcw
    ? 'bg-purple-50 text-purple-700 border-purple-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  const sizeClass = size === 'md' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[10px]';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded border ${style} ${sizeClass}`}
      title={`${optionStr} Option`}
    >
      {optionStr}
    </span>
  );
}

export function IsinDisambiguationBadge({ size = 'sm', title = 'AMFI Multi-Scheme ISIN (Official Source Conflict)' }) {
  const sizeClass = size === 'md' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[10px]';
  return (
    <span
      className={`inline-flex items-center space-x-1 font-semibold rounded bg-amber-50 text-amber-800 border border-amber-300 font-mono ${sizeClass}`}
      title={title}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
      <span>Shared ISIN</span>
    </span>
  );
}

export default {
  PortfolioStatusBadge,
  AmfiMasterBadge,
  NavDateBadge,
  AssetTypeBadge,
  SyncStatusBadge,
  RiskBadge,
  PlanBadge,
  OptionBadge,
  IsinDisambiguationBadge,
};
