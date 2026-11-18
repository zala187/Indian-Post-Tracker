const path = require('path');
const { fileURLToPath } = require('url');

async function run() {
  const appPath = path.resolve(__dirname, '../src/app.js');
  const { buildApp } = await import('file:///' + appPath.replace(/\\/g, '/'));

  process.env.COMPLIANCE_API_KEY = 'statutory-compliance-secret-key-2026';
  process.env.COMPLIANCE_OFFICER_ID = 'compliance-officer-01';
  process.env.COMPLIANCE_OFFICER_NAME = 'Senior Compliance Officer';

  const app = await buildApp({ logger: false });

  console.log('================================================================');
  console.log('   FINAL AUDIT: COMPREHENSIVE FASTIFY API ENDPOINTS CHECK       ');
  console.log('================================================================\n');

  const endpoints = [
    { method: 'GET', url: '/api/health', name: 'Health Check' },
    { method: 'GET', url: '/api/funds/stats', name: 'Funds Global Stats' },
    { method: 'GET', url: '/api/funds/amcs', name: 'AMC Dropdown List (56 AMCs)' },
    { method: 'GET', url: '/api/funds/categories', name: 'Category Tabs & Counters' },
    { method: 'GET', url: '/api/funds?limit=5', name: 'Screen 1: Funds Explorer Paginated' },
    { method: 'GET', url: '/api/funds?search=Parag&limit=5', name: 'Screen 1: Search by Name' },
    { method: 'GET', url: '/api/funds?schemeCode=122639', name: 'Screen 1: Search by Scheme Code' },
    { method: 'GET', url: '/api/funds?category=Equity&limit=5', name: 'Screen 1: Filter by Category' },
    { method: 'GET', url: '/api/funds?minAum=50000&limit=5', name: 'Screen 1: Filter by Min AUM' },
    { method: 'GET', url: '/api/funds?sortBy=aum&sortOrder=desc&limit=5', name: 'Screen 1: Sort by AUM Desc' },
    { method: 'GET', url: '/api/funds/1', name: 'Screen 2: Fund Detail by ID (1)' },
    { method: 'GET', url: '/api/funds/122639', name: 'Screen 2: Fund Detail by Scheme Code (122639)' },
    { method: 'GET', url: '/api/securities/INE040A01034', name: 'Screen 3: Security Detail (HDFC Bank)' },
    { method: 'GET', url: '/api/sync-logs?limit=5', name: 'Screen 4: Monthly Sync Logs' },
    { method: 'GET', url: '/api/sync-logs/stats', name: 'Screen 4: Sync Logs Stats' },
    { 
      method: 'GET', 
      url: '/api/admin/metadata/pending', 
      headers: { authorization: 'Bearer statutory-compliance-secret-key-2026' }, 
      name: 'Out-of-Scope: Admin Pending Metadata' 
    },
    { 
      method: 'GET', 
      url: '/api/admin/metadata/review/STG-119421-1', 
      headers: { authorization: 'Bearer statutory-compliance-secret-key-2026' }, 
      name: 'Out-of-Scope: Admin Metadata Review STG-119421-1' 
    },
  ];

  const results = [];

  for (const ep of endpoints) {
    const start = Date.now();
    const res = await app.inject({
      method: ep.method,
      url: ep.url,
      headers: ep.headers || {},
    });
    const duration = Date.now() - start;
    let body = {};
    try {
      body = JSON.parse(res.body);
    } catch (e) {
      body = { raw: res.body };
    }

    results.push({
      name: ep.name,
      method: ep.method,
      url: ep.url,
      status: res.statusCode,
      success: body.success ?? (res.statusCode === 200),
      durationMs: duration,
      summary: extractSummary(ep.url, body)
    });
  }

  function extractSummary(url, body) {
    if (!body) return 'No body';
    if (url.includes('/health')) return `status: ${body.status || 'OK'}`;
    if (url.includes('/stats')) return `totalFunds: ${body.data?.totalFunds || body.totalFunds || 'N/A'}`;
    if (url.includes('/amcs')) return `count: ${body.data?.length || body.length || 'N/A'} AMCs`;
    if (url.includes('/categories')) return `categories: ${body.data?.length || Object.keys(body.data || {}).length} categories`;
    if (url.includes('/securities/')) return `security: ${body.data?.security?.name || 'N/A'}, holdingFunds: ${body.data?.holdingFunds?.length || 0}`;
    if (url.includes('/funds/122639') || url.includes('/funds/1')) return `fund: ${body.data?.schemeName || 'N/A'}, holdingsCount: ${body.data?.holdings?.length || 0}`;
    if (url.includes('/sync-logs')) return `totalLogs: ${body.data?.total || body.data?.logs?.length || 'N/A'}`;
    if (url.includes('/admin/metadata/pending')) return `totalPending: ${body.data?.totalPending || 'N/A'}`;
    if (url.includes('/admin/metadata/review')) return `recordId: ${body.data?.record?.id || 'N/A'}`;
    if (url.includes('/funds')) return `pagination: page ${body.data?.pagination?.page || 1}, total ${body.data?.pagination?.total || body.data?.total || 'N/A'}`;
    return 'OK';
  }

  console.table(results);

  await app.close();
}

run().catch(console.error);
