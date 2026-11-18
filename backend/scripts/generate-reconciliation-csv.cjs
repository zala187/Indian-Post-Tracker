const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:<admin_password>@localhost:5432/mf_tracker_v2?schema=public'
    }
  }
});

async function main() {
  console.log('=== GENERATING TASK 4 IMPORTED FUNDS RECONCILIATION CSV ===\n');

  const regMod = await import('../src/scraper/sourceRegistry.js');
  const verifiedSources = regMod.VERIFIED_SOURCES || {};

  const funds = await prisma.mutualFund.findMany({
    where: { portfolioStatus: 'PORTFOLIO_VERIFIED' },
    include: {
      amc: true,
      holdings: {
        include: { security: true }
      }
    },
    orderBy: { id: 'asc' }
  });

  console.log(`Found ${funds.length} portfolio-verified funds in database`);

  const csvRows = [
    [
      'scheme_code',
      'scheme_name',
      'amc_code',
      'amc_name',
      'category',
      'plan_type',
      'option_type',
      'isin',
      'reporting_month',
      'source_file',
      'source_sheet',
      'holdings_count',
      'disclosed_aum_crores',
      'holdings_market_val_crores',
      'aum_difference_crores',
      'expense_ratio_ter',
      'sum_percentage_weights',
      'weight_variance_pct',
      'equity_pct',
      'debt_pct',
      'cash_equivalent_pct',
      'fof_unit_pct',
      'official_url',
      'reconciliation_status'
    ].join(',')
  ];

  for (const f of funds) {
    const src = verifiedSources[f.schemeCode] || {};
    let sumWeight = 0;
    let sumValInr = 0;
    let equityPct = 0;
    let debtPct = 0;
    let cashPct = 0;
    let fofPct = 0;

    for (const h of f.holdings) {
      const w = Number(h.percentageOfNav) || 0;
      const v = Number(h.marketValueInInr) || 0;
      sumWeight += w;
      sumValInr += v;

      if (h.security.assetType === 'EQUITY') equityPct += w;
      else if (h.security.assetType === 'DEBT') debtPct += w;
      else if (h.security.assetType === 'CASH_EQUIVALENT') cashPct += w;
      else if (h.security.assetType === 'MUTUAL_FUND_UNIT') fofPct += w;
    }

    const valCr = sumValInr / 1e7;
    const aum = f.aumCrores ? Number(f.aumCrores) : valCr;
    const diff = Math.abs(valCr - aum);
    const weightVariance = Math.abs(sumWeight - 100);

    const cleanName = `"${f.schemeName.replace(/"/g, '""')}"`;
    const cleanAmcName = `"${(f.amc?.name || '').replace(/"/g, '""')}"`;
    const cleanUrl = `"${(src.officialUrl || '').replace(/"/g, '""')}"`;

    const row = [
      f.schemeCode,
      cleanName,
      f.amc?.code || '',
      cleanAmcName,
      `"${f.category || ''}"`,
      f.planType || 'Direct',
      f.optionType || 'Growth',
      f.isin || '',
      src.defaultPortfolioMonth || '2026-09-30',
      src.fileName || '',
      src.sheetName || '',
      f.holdings.length,
      aum.toFixed(4),
      valCr.toFixed(4),
      diff.toFixed(4),
      f.expenseRatio !== null ? `${Number(f.expenseRatio).toFixed(2)}%` : 'NULL',
      `${sumWeight.toFixed(4)}%`,
      `${weightVariance.toFixed(4)}%`,
      `${equityPct.toFixed(2)}%`,
      `${debtPct.toFixed(2)}%`,
      `${cashPct.toFixed(2)}%`,
      `${fofPct.toFixed(2)}%`,
      cleanUrl,
      weightVariance <= 0.05 ? 'FULLY_RECONCILED' : 'DISCREPANCY_FLAGGED'
    ].join(',');

    csvRows.push(row);
  }

  const outPath = path.resolve(__dirname, '../../task4_imported_funds_reconciliation.csv');
  fs.writeFileSync(outPath, csvRows.join('\n'), 'utf8');
  console.log(`Generated CSV reconciliation report at: ${outPath} (${csvRows.length - 1} funds)`);

  await prisma.$disconnect();
}

main().catch(console.error);
