
import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { FreshnessProvider } from './context/FreshnessContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import FundExplorer from './pages/FundExplorer';
import FundDetail from './pages/FundDetail';
import StockExplorer from './pages/StockExplorer';
import SecurityDetail from './pages/SecurityDetail';
import SyncLogs from './pages/SyncLogs';
import MetadataApproval from './pages/MetadataApproval';
import NotFound from './pages/NotFound';

export default function App() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <FreshnessProvider>
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 md:pl-64 lg:pl-72">
          <Navbar onOpenMobile={() => setMobileSidebarOpen(true)} />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/funds" replace />} />
              <Route path="/funds" element={<FundExplorer />} />
              <Route path="/funds/:id" element={<FundDetail />} />
              <Route path="/securities" element={<StockExplorer />} />
              <Route path="/securities/:isin" element={<SecurityDetail />} />
              <Route path="/admin/sync-logs" element={<SyncLogs />} />
              <Route path="/admin/metadata" element={<MetadataApproval />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <footer className="bg-white border-t border-slate-200/80 py-4 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto px-4">
              Indian Mutual Fund Tracker
            </div>
          </footer>
        </div>
      </div>

      <Analytics />
    </FreshnessProvider>
  );
}
