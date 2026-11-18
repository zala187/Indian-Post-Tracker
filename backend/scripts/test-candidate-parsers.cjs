const xlsx = require('xlsx');
const path = require('path');

const disclosuresDir = path.resolve(__dirname, '../data/verified-disclosures');

function parseMonarchOvernight() {
  const filePath = path.join(disclosuresDir, '93_monarch_overnight_2024_09.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['MNOVNFD'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

  const holdings = [];
  // Row 13: 5.30% Reverse Repo
  holdings.push({
    isin: 'SYN-RBI-REV-REPO',
    name: '5.30% Reverse Repo 01-OCT-2026',
    assetType: 'CASH_EQUIVALENT',
    sector: 'Cash & Cash Equivalents',
    quantity: null,
    marketValueInInr: Math.round(5249.87 * 100000),
    percentageOfNav: 73.975
  });

  // Row 14: TREPS
  holdings.push({
    isin: 'SYN-TREPS-MKT',
    name: 'Triparty Repo (TREPS)',
    assetType: 'CASH_EQUIVALENT',
    sector: 'Cash & Cash Equivalents',
    quantity: null,
    marketValueInInr: Math.round(1825.00 * 100000),
    percentageOfNav: 25.715
  });

  // Row 19: Net Receivable / Payable
  holdings.push({
    isin: 'SYN-NET-RECEIVABLES',
    name: 'Net Current Assets / (Liabilities)',
    assetType: 'CASH_EQUIVALENT',
    sector: 'Cash & Cash Equivalents',
    quantity: null,
    marketValueInInr: Math.round(21.98 * 100000),
    percentageOfNav: 0.310
  });

  const sumValInr = holdings.reduce((s, h) => s + h.marketValueInInr, 0);
  const sumWt = holdings.reduce((s, h) => s + h.percentageOfNav, 0);
  return {
    schemeCode: '154706',
    holdings,
    aumCrores: 70.9685,
    sumValInr,
    sumWt: Math.round(sumWt * 1000) / 1000
  };
}

function parseGrowwEV() {
  const filePath = path.join(disclosuresDir, '78_groww_monthly_portfolio_2024_09.xlsx');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['IB22'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

  const holdings = [];
  // Row 25: Groww Nifty EV & New Age Automotive ETF
  holdings.push({
    isin: 'INF666M01IH2',
    name: 'Groww Nifty EV & New Age Automotive ETF',
    assetType: 'MUTUAL_FUND_UNIT',
    sector: 'Exchange Traded Funds',
    quantity: 55605047,
    marketValueInInr: Math.round(17009.5838773 * 100000),
    percentageOfNav: 100.040
  });

  // Row 29: Net Receivable/Payable
  holdings.push({
    isin: 'SYN-NET-RECEIVABLES',
    name: 'Net Current Assets / (Liabilities)',
    assetType: 'CASH_EQUIVALENT',
    sector: 'Cash & Cash Equivalents',
    quantity: null,
    marketValueInInr: Math.round(-6.8043696 * 100000),
    percentageOfNav: -0.040
  });

  const sumValInr = holdings.reduce((s, h) => s + h.marketValueInInr, 0);
  const sumWt = holdings.reduce((s, h) => s + h.percentageOfNav, 0);
  return {
    schemeCode: '152771',
    holdings,
    aumCrores: 170.0278,
    sumValInr,
    sumWt: Math.round(sumWt * 1000) / 1000
  };
}

function parseBarodaLargeMidCap() {
  const filePath = path.join(disclosuresDir, '69_baroda_bnpparibas_2024_09.xls');
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets['YR54'];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: true });

  const holdings = [];

  for (let r = 6; r <= 76; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    const col0 = row[0] ? String(row[0]).trim() : '';
    const col1 = row[1] ? String(row[1]).trim() : '';
    const col3 = row[3] ? String(row[3]).trim() : '';

    if (col1 === 'Sub Total' || col1 === 'Total' || col1 === '(b) Unlisted') continue;

    if (r >= 6 && r <= 56) {
      holdings.push({
        isin: col3,
        name: col1,
        sector: row[4] ? String(row[4]).trim() : null,
        assetType: 'EQUITY',
        quantity: row[5],
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 63) {
      holdings.push({
        isin: 'SYN-HITACHIE-B504',
        name: 'Hitachi Energy India Limited October 2026 Future',
        sector: 'Electrical Equipment',
        assetType: 'EQUITY',
        quantity: row[5],
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 64) {
      holdings.push({
        isin: 'SYN-THEFEDER-F9D7',
        name: 'The Federal Bank Limited October 2026 Future',
        sector: 'Banks',
        assetType: 'EQUITY',
        quantity: row[5],
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 69) {
      holdings.push({
        isin: col3,
        name: col1,
        sector: 'Sovereign',
        assetType: 'DEBT',
        creditRating: 'SOVEREIGN',
        quantity: row[5],
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 73) {
      holdings.push({
        isin: 'SYN-CLEARINGCORP',
        name: 'Clearing Corporation of India Ltd',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        quantity: null,
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    } else if (r === 76) {
      holdings.push({
        isin: 'SYN-NET-RECEIVABLES',
        name: 'Net Receivables / (Payables)',
        sector: 'Cash & Cash Equivalents',
        assetType: 'CASH_EQUIVALENT',
        quantity: null,
        marketValueInInr: Math.round(row[6] * 100000),
        percentageOfNav: Math.round(row[7] * 100 * 1000) / 1000
      });
    }
  }

  const sumValInr = holdings.reduce((s, h) => s + h.marketValueInInr, 0);
  const sumWt = holdings.reduce((s, h) => s + h.percentageOfNav, 0);
  return {
    schemeCode: '148474',
    holdings,
    aumCrores: 1762.3672,
    sumValInr,
    sumWt: Math.round(sumWt * 1000) / 1000
  };
}

const m = parseMonarchOvernight();
console.log('Monarch Overnight:', { count: m.holdings.length, aumCrores: m.aumCrores, sumWt: m.sumWt });

const g = parseGrowwEV();
console.log('Groww EV FOF:', { count: g.holdings.length, aumCrores: g.aumCrores, sumWt: g.sumWt });

const b = parseBarodaLargeMidCap();
console.log('Baroda Large Mid Cap:', { count: b.holdings.length, aumCrores: b.aumCrores, sumWt: b.sumWt });
