const path = require('path');
const xlsx = require('xlsx');

const dir = path.resolve(__dirname, '../data/verified-disclosures');

const verifiedSchemes = [
  { id: 1, code: '122639', file: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPFCF' },
  { id: 2, code: '118989', file: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx', sheet: 'MIDCAP' },
  { id: 7, code: '119598', file: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SBILCF' },
  { id: 8, code: '118668', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GF' },
  { id: 9, code: '119018', file: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx', sheet: 'HDFCT2' },
  { id: 629, code: '143269', file: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPLF' },
  { id: 1364, code: '150159', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME05' },
  { id: 1436, code: '147481', file: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPTSF' },
  { id: 1490, code: '150387', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME25' },
  { id: 1494, code: '153738', file: '62_capitalmind_cmflexi_2024_09.xlsx', sheet: 'CMFLEXI_30th September 2026' },
  { id: 1605, code: '150264', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME20' },
  { id: 1643, code: '118692', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'LE' },
  { id: 1654, code: '119727', file: 'sbi-focused-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SFEF' },
  { id: 1735, code: '118678', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'GS' },
  { id: 1750, code: '119721', file: 'sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx', sheet: 'SLMF' },
  { id: 1788, code: '150187', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME04' },
  { id: 1835, code: '118632', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EA' },
  { id: 1888, code: '150212', file: '69_baroda_bnpparibas_2024_09.xls', sheet: 'T0ME02' },
  { id: 2487, code: '152033', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'IT' },
  { id: 2812, code: '118778', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SC' },
  { id: 2889, code: '118784', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'SE' },
  { id: 2969, code: '141808', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB11' },
  { id: 3182, code: '119133', file: '78_groww_monthly_portfolio_2024_09.xlsx', sheet: 'IB01' },
  { id: 3324, code: '118650', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'EO' },
  { id: 3397, code: '118589', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'BF' },
  { id: 3404, code: '118759', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PH' },
  { id: 3410, code: '118763', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'PS' },
  { id: 3639, code: '118724', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'ME' },
  { id: 3649, code: '153693', file: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls', sheet: 'MC' },
  { id: 4394, code: '148958', file: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx', sheet: 'PPCHF' }
];

const results = [];

for (const item of verifiedSchemes) {
  const filePath = path.join(dir, item.file);
  try {
    const wb = xlsx.readFile(filePath);
    let ws = wb.Sheets[item.sheet];
    if (!ws && wb.SheetNames.length === 1) ws = wb.Sheets[wb.SheetNames[0]];
    if (!ws) {
      console.log(`[ID ${item.id}] Sheet "${item.sheet}" NOT found in ${item.file}. Available: ${wb.SheetNames.slice(0, 5).join(', ')}`);
      continue;
    }
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    let benchmark = null;
    let grandTotalLakhs = null;
    let ter = null;
    let manager = null;

    for (let r = 0; r < rows.length; r++) {
      const line = (rows[r] || []).join(' | ');
      // Benchmark regex
      if (!benchmark) {
        let m = line.match(/BENCHMARK\s*(?:NAME)?\s*[:\-]\s*([^\n\r|]+)/i);
        if (m) benchmark = m[1].trim();
        else if (/AMFI Tier 1 Benchmark/i.test(line) && rows[r+1]) {
          const nextLine = (rows[r+1] || []).join(' ');
          const bmMatch = nextLine.match(/\(([^)]+)\)/);
          if (bmMatch) benchmark = bmMatch[1].trim();
        }
      }
      // Grand Total
      if (/GRAND TOTAL|Total Net Assets/i.test(line)) {
        for (const cell of (rows[r] || [])) {
          const val = parseFloat(cell);
          if (!isNaN(val) && val > 10) {
            grandTotalLakhs = val;
            break;
          }
        }
      }
      // TER
      if (/Expense Ratio|TER/i.test(line)) {
        for (const cell of (rows[r] || [])) {
          const val = parseFloat(cell);
          if (!isNaN(val) && val > 0 && val < 10) {
            ter = val;
            break;
          }
        }
      }
    }

    results.push({
      id: item.id,
      code: item.code,
      file: item.file,
      sheet: item.sheet,
      benchmark,
      grandTotalLakhs,
      grandTotalCrores: grandTotalLakhs ? grandTotalLakhs / 100 : null,
      ter
    });
  } catch (err) {
    console.log(`[ID ${item.id}] Error reading ${item.file}: ${err.message}`);
  }
}

console.log('\n=== METADATA EXTRACTED FOR 30 VERIFIED SCHEMES ===');
console.table(results);
