import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto text-center py-24 px-4">
      <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400 shadow-sm">
        <FileQuestion className="w-8 h-8 text-slate-400" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Page Not Found</h1>
      <p className="text-xs text-slate-500 mb-6">
        The screen or resource you requested does not exist on this dashboard.
      </p>
      <Link
        to="/funds"
        className="inline-flex items-center space-x-2 px-4 py-2 bg-[#0b1329] hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Fund Directory</span>
      </Link>
    </div>
  );
}
