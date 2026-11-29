import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const DEFAULT_FRESHNESS = {
  currentDate: null,
  currentDateFormatted: '—',
  latestNavDate: null,
  latestNavDateFormatted: '—',
  latestPortfolioMonth: null,
  latestPortfolioMonthFormatted: '—',
  latestAvailablePortfolioMonth: null,
  latestAvailablePortfolioMonthFormatted: '—',
  latestAvailableSchemesCount: null,
  latestAvailableCoverageRatio: null,
  primaryVerifiedPortfolioMonth: null,
  primaryVerifiedPortfolioMonthFormatted: '—',
  primaryVerifiedSchemesCount: null,
  primaryVerifiedCoverageRatio: null,
  pendingVerificationCount: null,
  historicalSchemesCount: null,
  unavailableSchemesCount: null,
  universalBaselinePortfolioMonth: null,
  universalBaselinePortfolioMonthFormatted: null,
  universalBaselineSchemesCount: null,
  lastSyncTimestamp: null,
  lastSyncTimestampFormatted: null,
  portfolioVerificationNotice: 'Loading statutory freshness metadata...',
  subsequentDisclosureStatus: '',
  verifiedSchemesCount: null,
  currentVerifiedSchemesCount: null,
  totalVerifiedUniverse: null,
  totalSchemesCount: null,
  isCurrentPortfolioVerified: false,
  isUniversalBaselineVerified: false,
  isLatestMonthUniversallyVerified: false,
  universalBaselineStatus: null,
  portfolioCoverageStatus: null,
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
