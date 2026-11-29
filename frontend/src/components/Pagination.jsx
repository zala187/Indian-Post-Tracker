import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  pagination,
  currentPage,
  totalPages: propTotalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  const page = pagination?.page ?? currentPage ?? 1;
  const totalPages = pagination?.totalPages ?? propTotalPages ?? 1;
  const total = pagination?.total ?? totalItems ?? 0;
  const limit = pagination?.limit ?? pageSize ?? 25;
  const hasPrev = pagination?.hasPrev ?? page > 1;
  const hasNext = pagination?.hasNext ?? page < totalPages;

  if (totalPages <= 1) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
    >
      <div className="text-slate-500 font-mono">
        Showing <span className="font-semibold text-slate-900">{startItem.toLocaleString('en-IN')}</span> to{' '}
        <span className="font-semibold text-slate-900">{endItem.toLocaleString('en-IN')}</span> of{' '}
        <span className="font-bold text-slate-900">{total.toLocaleString('en-IN')}</span> records
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrev}
          aria-label="Previous Page"
          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <div className="font-mono text-slate-600 px-2" aria-live="polite">
          Page <span className="font-bold text-slate-900">{page.toLocaleString('en-IN')}</span> of{' '}
          <span className="font-bold text-slate-900">{totalPages.toLocaleString('en-IN')}</span>
        </div>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          aria-label="Next Page"
          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}
