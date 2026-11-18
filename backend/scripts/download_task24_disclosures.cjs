const fs = require('fs');
const path = require('path');

const targetDir = path.resolve(__dirname, '../data/verified-disclosures');

async function downloadFile(url, destName) {
  const destPath = path.join(targetDir, destName);
  if (fs.existsSync(destPath)) {
    console.log(`Already exists: ${destName}`);
    return destPath;
  }
  console.log(`Downloading ${destName} from ${url}...`);
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: status ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buffer);
  console.log(`Saved ${destName} (${(buffer.length / 1024).toFixed(1)} KB)`);
  return destPath;
}

async function main() {
  // 1. DSP
  const dspSrc = path.resolve('scratch/dsp_debt_oct_2026.xlsx');
  const dspDest = path.join(targetDir, '12_dsp_statutory_debt_2026_10.xlsx');
  if (!fs.existsSync(dspDest) && fs.existsSync(dspSrc)) {
    fs.copyFileSync(dspSrc, dspDest);
    console.log('Copied DSP workbook to', path.basename(dspDest));
  }

  // 2. Quantum
  const qSrc = path.resolve('scratch/quantum_test.xlsx');
  const qDest = path.join(targetDir, '21_quantum_all_schemes_2026_10.xlsx');
  if (!fs.existsSync(qDest) && fs.existsSync(qSrc)) {
    fs.copyFileSync(qSrc, qDest);
    console.log('Copied Quantum workbook to', path.basename(qDest));
  }

  // 3. Samco
  const samcoFiles = [
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_Samco_Flexicap_Fund_1794226836.xlsx', name: '44_samco_flexicap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_Samco_Small_Cap_Fund_1794226770.xlsx', name: '44_samco_smallcap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoMultiCapFund_1794226768.xlsx', name: '44_samco_multicap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoMultiAssetAllocationFund_1794226766.xlsx', name: '44_samco_multiasset_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoMid_CapFund_1794226764.xlsx', name: '44_samco_midcap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoLargeCapFund_1794226762.xlsx', name: '44_samco_largecap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoLargeMidCapFund_1794226760.xlsx', name: '44_samco_largemidcap_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoELSSTaxSaverFund_1794226758.xlsx', name: '44_samco_elss_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_SamcoDynamicAssetAllocationFund_1794226756.xlsx', name: '44_samco_dynamicasset_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_Samco_Arbitrage_Fund_1794226753.xlsx', name: '44_samco_arbitrage_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_Samco_Active_Momentum_Fund_1794226751.xlsx', name: '44_samco_activemomentum_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_Portfolio_Monthly_Fortnightly_OvernightFund_31102026_1793705979.xlsx', name: '44_samco_overnight_2026_10.xlsx' },
    { url: 'https://media.samcomf.com/scomamc/amc_documents/IN_MF_MONTHLY_PORTFOLIO_October_2026_Samco_Special_Opportunities_Fund_1794226838.xlsx', name: '44_samco_specialopp_2026_10.xlsx' }
  ];

  for (const s of samcoFiles) {
    try {
      await downloadFile(s.url, s.name);
    } catch (e) {
      console.error(`Failed ${s.name}:`, e.message);
    }
  }

  // 4. Zerodha
  const zerodhaFiles = [
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZNFTY - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_nifty50_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZE100 - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_elss100_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZE150 - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_midcap150_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZESML - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_smallcap250_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZLIQD - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_liquid_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZGOLD - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_gold_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZSLVR - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_silver_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZN250 - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_largemid250_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZOVER - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_overnight_2026_10.xlsx' }
  ];

  for (const z of zerodhaFiles) {
    try {
      await downloadFile(z.url, z.name);
    } catch (e) {
      console.error(`Failed ${z.name}:`, e.message);
    }
  }

  // 5. Helios
  const heliosFiles = [
    { url: 'https://www.heliosmf.in/wp-content/uploads/2026/11/helios-flexi-cap-fund-monthly-portfolio-as-on-31st-october-2026.xlsx', name: '47_helios_flexicap_2026_10.xlsx' },
    { url: 'https://www.heliosmf.in/wp-content/uploads/2026/11/helios-small-cap-fund-monthly-portfolio-as-on-31st-october-2026.xlsx', name: '47_helios_smallcap_2026_10.xlsx' },
    { url: 'https://www.heliosmf.in/wp-content/uploads/2026/11/helios-balanced-advantage-fund-monthly-portfolio-as-on-31st-october-2026.xlsx', name: '47_helios_balancedadv_2026_10.xlsx' },
    { url: 'https://www.heliosmf.in/wp-content/uploads/2026/11/helios-overnight-fund-monthly-portfolio-as-on-31st-october-2026.xlsx', name: '47_helios_overnight_2026_10.xlsx' }
  ];

  for (const h of heliosFiles) {
    try {
      await downloadFile(h.url, h.name);
    } catch (e) {
      console.error(`Failed ${h.name}:`, e.message);
    }
  }

  console.log('All downloads completed!');
}

main().catch(console.error);
