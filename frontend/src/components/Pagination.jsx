import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total, limit } = pagination;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className="flex flex-col sm:flex-row items-center justify-between gap-3 py-3.5 px-4 bg-slate-50/50 border-t border-slate-200/80 rounded-b-2xl"
    >
      <div className="text-xs text-slate-500 font-mono">
        Showing <span className="font-semibold text-slate-900">{startItem.toLocaleString('en-IN')}</span> to{' '}
        <span className="font-semibold text-slate-900">{endItem.toLocaleString('en-IN')}</span> of{' '}
        <span className="font-bold text-slate-900">{total.toLocaleString('en-IN')}</span> schemes
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={!pagination.hasPrev}
          aria-label="Previous Page"
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs focus-visible:outline-2"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <div className="text-xs font-mono text-slate-600 px-2" aria-live="polite">
          Page <span className="font-bold text-slate-900">{page.toLocaleString('en-IN')}</span> of{' '}
          <span className="font-bold text-slate-900">{totalPages.toLocaleString('en-IN')}</span>
        </div>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={!pagination.hasNext}
          aria-label="Next Page"
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs focus-visible:outline-2"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}
