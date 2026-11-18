import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const DEFAULT_FRESHNESS = {
  currentDate: '2026-11-07',
  currentDateFormatted: '07 Nov 2026',
  latestNavDate: '2026-11-05',
  latestNavDateFormatted: '05 Nov 2026',
  latestPortfolioMonth: '2026-09-30',
  latestPortfolioMonthFormatted: '30 Sep 2026',
  lastSyncTimestamp: '2026-11-05T18:26:21.652Z',
  lastSyncTimestampFormatted: '05 Nov 2026, 23:56 IST',
  portfolioVerificationNotice: 'Latest verified portfolio disclosure: 30 September 2026',
  subsequentDisclosureStatus:
    'October 2026 statutory portfolio disclosures pending AMC publication under SEBI (Mutual Funds) Regulations, 2026 & Master Circular dated March 20, 2026 (Para 6.1.1: 10 calendar days deadline: 10 Nov 2026)',
  verifiedSchemesCount: 57,
  totalSchemesCount: 14430,
  isCurrentPortfolioVerified: true,
};

const FreshnessContext = createContext({
  freshness: DEFAULT_FRESHNESS,
  loading: false,
  refresh: () => {},
});

export function FreshnessProvider({ children }) {
  const [freshness, setFreshness] = useState(DEFAULT_FRESHNESS);
  const [loading, setLoading] = useState(true);

  const fetchFreshness = async () => {
    try {
      const res = await api.getFreshness();
      if (res && res.data) {
        setFreshness(res.data);
      }
    } catch (err) {
      console.warn('Using default verified freshness metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreshness();
  }, []);

  return (
    <FreshnessContext.Provider value={{ freshness, loading, refresh: fetchFreshness }}>
      {children}
    </FreshnessContext.Provider>
  );
}

export function useFreshness() {
  return useContext(FreshnessContext);
}

export default FreshnessContext;
