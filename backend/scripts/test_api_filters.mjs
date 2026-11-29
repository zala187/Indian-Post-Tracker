import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { assertTestDatabase } from '../src/utils/testDatabaseGuard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const targetTestUrl = process.env.ISOLATED_DATABASE_URL;
if (!targetTestUrl) {
  throw new Error('ISOLATED_DATABASE_URL is not set.');
}
const testDbTarget = assertTestDatabase(targetTestUrl, 'test_api_filters.mjs');
process.env.APP_DATABASE_URL = testDbTarget.rawUrl;

const { buildApp } = await import('../src/app.js');
const { default: prisma } = await import('../src/prisma.js');

async function run() {
  const app = await buildApp({ logger: { level: 'silent' } });

  try {
    console.log('=== TESTING API PORTFOLIO STATUS FILTERS (ISOLATED DB) ===');

    // 1. Current Period Filter
    const currentRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=CURRENT_PERIOD_VERIFIED&limit=10' });
    const currentBody = JSON.parse(currentRes.body);
    console.log('CURRENT_PERIOD_VERIFIED total:', currentBody.pagination.total);

    // Verify 119834 is NOT in current
    const check119834Current = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=CURRENT_PERIOD_VERIFIED&search=119834' });
    const check119834CurrentBody = JSON.parse(check119834Current.body);
    console.log('Search 119834 in CURRENT_PERIOD_VERIFIED total:', check119834CurrentBody.pagination.total);

    // 2. Historical Period Filter
    const histRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=HISTORICAL_DISCLOSURE_ONLY&limit=10' });
    const histBody = JSON.parse(histRes.body);
    console.log('HISTORICAL_DISCLOSURE_ONLY total:', histBody.pagination.total);

    // Verify 119834 IS in historical
    const check119834Hist = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=HISTORICAL_DISCLOSURE_ONLY&search=119834' });
    const check119834HistBody = JSON.parse(check119834Hist.body);
    console.log('Search 119834 in HISTORICAL_DISCLOSURE_ONLY total:', check119834HistBody.pagination.total);
    if (check119834HistBody.data.length > 0) {
      const fund = check119834HistBody.data[0];
      console.log('Found 119834 in search:', fund.schemeCode, fund.schemeName, fund.portfolioStatus);
    }

    // 3. Unavailable Filter
    const unavailRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=PORTFOLIO_UNAVAILABLE&limit=10' });
    const unavailBody = JSON.parse(unavailRes.body);
    console.log('PORTFOLIO_UNAVAILABLE total:', unavailBody.pagination.total);

    // 4. All Portfolios with Filings (Current + Historical)
    const filingsRes = await app.inject({ method: 'GET', url: '/api/funds?portfolio_status=PORTFOLIO_VERIFIED&limit=10' });
    const filingsBody = JSON.parse(filingsRes.body);
    console.log('PORTFOLIO_VERIFIED (all filings) total:', filingsBody.pagination.total);

    // 5. Partition check: current (1,314) + historical (491) + unavailable (12,625) = 14,430
    const sum = currentBody.pagination.total + histBody.pagination.total + unavailBody.pagination.total;
    console.log(`Sum: ${currentBody.pagination.total} + ${histBody.pagination.total} + ${unavailBody.pagination.total} = ${sum}`);

    // Total funds in database
    const allRes = await app.inject({ method: 'GET', url: '/api/funds?limit=10' });
    const allBody = JSON.parse(allRes.body);
    console.log('All funds total:', allBody.pagination.total);

    if (sum === allBody.pagination.total && sum === 14430) {
      console.log('SUCCESS: Exact partition of all 14,430 mutual funds across the 3 mutually exclusive categories!');
    } else {
      console.error('MISMATCH in partition sum!');
    }

    // 6. Test GET /api/funds/:id for 119834
    if (check119834HistBody.data.length > 0) {
      const fundId = check119834HistBody.data[0].id;
      const detailRes = await app.inject({ method: 'GET', url: `/api/funds/${fundId}` });
      const detailBody = JSON.parse(detailRes.body);
      console.log('Detail for 119834 fund.portfolioStatus:', detailBody.data.fund.portfolioStatus);
      console.log('Detail for 119834 fund.reportingPeriodClassification:', detailBody.data.fund.reportingPeriodClassification);
      console.log('Detail for 119834 fund.isHistoricalOnly:', detailBody.data.fund.isHistoricalOnly);
      console.log('Detail for 119834 fund.isCurrentPeriodVerified:', detailBody.data.fund.isCurrentPeriodVerified);
      console.log('Detail for 119834 holdings count:', detailBody.data.holdings?.length);
      console.log('Detail for 119834 holdings max portfolioMonth:', detailBody.data.holdings?.[0]?.portfolioMonth);
    }

  } finally {
    await app.close();
    await prisma.$disconnect();
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
