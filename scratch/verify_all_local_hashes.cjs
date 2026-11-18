const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const filesToVerify = [
  // verified disclosures
  'backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx',
  'backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx',
  'backend/data/verified-disclosures/12_dsp_statutory_equity_2026_10.xlsx',
  'backend/data/verified-disclosures/6_sbi_all_schemes_2024_09.xlsx',
  'backend/data/verified-disclosures/sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
  'backend/data/verified-disclosures/sbi-large-midcap-fund-monthly-portfolio---september-2026.xlsx',
  'backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx',
  // evidence closure task25g
  'backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx',
  'backend/data/evidence-closure-task25g/dsp_fund_performance_oct2026.xlsx',
  'backend/data/evidence-closure-task25g/ppfas_flexicap_sid.pdf',
  'backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf',
  'backend/data/evidence-closure-task25g/ppfas_elss_sid.pdf',
  'backend/data/evidence-closure-task25g/ppfas_conservative_hybrid_sid.pdf',
  'backend/data/evidence-closure-task25g/nippon_multicap_sid.pdf',
  'backend/data/evidence-closure-task25g/nippon_growth_midcap_sid.pdf',
  'backend/data/evidence-closure-task25g/nippon_pharma_sid.pdf',
  'backend/data/evidence-closure-task25g/nippon_smallcap_sid.pdf',
  'backend/data/evidence-closure-task25g/groww_elss_sid.pdf',
  'backend/data/evidence-closure-task25g/groww_largecap_sid.pdf',
  'backend/data/evidence-closure-task25g/sbi_largecap_sid.pdf',
  'backend/data/evidence-closure-task25g/sbi_largemidcap_sid.pdf',
  'backend/data/evidence-closure-task25g/sbi_focused_sid.pdf',
  'backend/data/evidence-closure-task25g/hdfc_top100_sid.pdf',
  'backend/data/evidence-closure-task25g/hdfc_midcap_sid.pdf',
  'backend/data/evidence-closure-task25g/motilal_nasdaq100_sid.pdf',
  // Newly downloaded Tata PDFs
  'backend/data/evidence-closure-task25g/tata_ibx_gilt_2026_merger_notice.pdf',
  'backend/data/evidence-closure-task25g/tata_quant_merger_notice.pdf',
  'backend/data/evidence-closure-task25g/tata_pharma_benchmark_revision_addendum.pdf'
];

const results = [];
for (const relPath of filesToVerify) {
  const fullPath = path.resolve(relPath);
  const exists = fs.existsSync(fullPath);
  if (!exists) {
    results.push({ relPath, exists: false, size: 0, hash: 'MISSING' });
  } else {
    const buf = fs.readFileSync(fullPath);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    results.push({ relPath, exists: true, size: buf.length, hash });
  }
}

console.log('--- VERIFICATION OF PHYSICAL FILES AND SHA-256 HASHES ---');
console.table(results);

fs.writeFileSync('scratch/all_file_hashes_verified.json', JSON.stringify(results, null, 2));
