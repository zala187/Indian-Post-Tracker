import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { FreshnessProvider } from './context/FreshnessContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DemoBanner from './components/DemoBanner';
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
        {/* Dark Navy Sidebar */}
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Main Content Area (offset by sidebar width on desktop) */}
        <div className="flex-1 flex flex-col min-w-0 md:pl-64 lg:pl-72">
          {/* Top Demo Context Banner */}
          <DemoBanner />

          {/* Global Top Navbar */}
          <Navbar onOpenMobile={() => setMobileSidebarOpen(true)} />

          {/* Page Routes */}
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

          {/* Footer */}
          <footer className="bg-white border-t border-slate-200/80 py-4 text-center text-xs text-slate-500 font-mono">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                India Mutual Fund Portfolio & Reverse Holdings Tracker • mf_tracker_v2
              </div>
              <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                <span>Fastify 5</span>
                <span>•</span>
                <span>Prisma ORM</span>
                <span>•</span>
                <span>PostgreSQL 18</span>
                <span>•</span>
                <span>React 18 + Tailwind</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </FreshnessProvider>
  );
}
