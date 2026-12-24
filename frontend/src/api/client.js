// API Client for India Mutual Fund Portfolio Tracker Backend
const API_BASE_URL = (import.meta.env && import.meta.env.VITE_API_URL) || '/api';

/**
 * Helper to build query parameter strings safely.
 */
function buildQueryString(params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, value);
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Standard fetch wrapper with JSON parsing and standardized error handling.
 */
async function fetchJson(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const headers = {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    };
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const rawText = await res.text();
    let data = null;
    let isValidJson = false;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
        isValidJson = true;
      } catch {
        isValidJson = false;
      }
    }

    if (!res.ok) {
      const errorMessage =
        data?.error?.message ||
        data?.message ||
        `Request failed with HTTP status ${res.status}`;
      const error = new Error(errorMessage);
      error.statusCode = res.status;
      error.code = data?.error?.code || 'API_ERROR';
      error.data = data;
      throw error;
    }

    if (!isValidJson || data === null) {
      const parseError = new Error(
        `API returned an unexpected non-JSON response for ${endpoint}. Please verify API routing.`
      );
      parseError.statusCode = res.status;
      parseError.code = 'INVALID_JSON_RESPONSE';
      throw parseError;
    }

    return data;
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }
    // Network failure or connection refused
    const networkError = new Error(
      `Cannot connect to backend API server at ${url}. Ensure the backend is running on port 5001.`
    );
    networkError.statusCode = 0;
    networkError.code = 'NETWORK_ERROR';
    throw networkError;
  }
}

export const api = {
  // GET /api/health
  getHealth: () => fetchJson('/health'),

  // GET /api/freshness
  getFreshness: () => fetchJson('/freshness'),

  // GET /api/funds
  getFunds: (params = {}) => fetchJson(`/funds${buildQueryString(params)}`),

  // GET /api/funds/:id
  getFundById: (id) => fetchJson(`/funds/${encodeURIComponent(id)}`),

  // GET /api/securities
  getSecurities: (params = {}) => fetchJson(`/securities${buildQueryString(params)}`),

  // GET /api/securities/:isin
  getSecurityByIsin: (isin) => fetchJson(`/securities/${encodeURIComponent(isin)}`),

  // GET /api/sync-logs
  getSyncLogs: (params = {}) => fetchJson(`/sync-logs${buildQueryString(params)}`),

  // GET /api/sync-logs/summary
  getSyncSummary: () => fetchJson('/sync-logs/summary'),

  // POST /api/sync-logs/retry
  retrySync: () => fetchJson('/sync-logs/retry', { method: 'POST', body: JSON.stringify({}) }),

  // GET /api/amcs
  getAmcs: () => fetchJson('/amcs'),

  // GET /api/categories
  getCategories: () => fetchJson('/categories'),

  // GET /api/admin/metadata/pending
  getPendingMetadata: (headers = {}) => fetchJson('/admin/metadata/pending', { headers }),

  // GET /api/admin/metadata/review/:id
  getMetadataReview: (id, headers = {}) => fetchJson(`/admin/metadata/review/${encodeURIComponent(id)}`, { headers }),

  // POST /api/admin/metadata/approve/:id
  approveMetadata: (id, data = {}, headers = {}) =>
    fetchJson(`/admin/metadata/approve/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify(data),
      headers,
    }),

  // POST /api/admin/metadata/reject/:id
  rejectMetadata: (id, data = {}, headers = {}) =>
    fetchJson(`/admin/metadata/reject/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify(data),
      headers,
    }),

  // POST /api/admin/metadata/promote/:id
  promoteMetadata: (id, data = {}, headers = {}) =>
    fetchJson(`/admin/metadata/promote/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: JSON.stringify(data),
      headers,
    }),
};

export default api;
