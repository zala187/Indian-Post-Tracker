const fs = require('fs');
const path = require('path');

const targets = [
  { amc: 'tata-mf', code: '119421', url: 'https://www.tatamutualfund.com/system/files/2025-12/Tata%20Money%20Market%20Fund-SID.pdf', file: 'tata_money_market_sid.pdf' },
  { amc: 'baroda-bnp-paribas-mf', code: '148475', url: 'https://www.barodabnpparibasmf.in/assets/download_documents/Baroda_BNP_Paribas_Large_and_Mid_Cap_Fund_20636.pdf', file: 'baroda_large_midcap_sid.pdf' },
  { amc: 'dsp-mf', code: '103349', url: 'https://www.dspim.com/media/pages/downloads/8df14d1f53-1757771717/sid-dsp-liquidity-fund-nov24.pdf', file: 'dsp_liquid_sid.pdf' },
  { amc: 'quantum-mf', code: '103491', url: 'https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102', file: 'quantum_value_fund_sid.pdf' },
  { amc: 'samco-mf', code: '151753', url: 'https://www.samcomf.com/amc-document-download/KIM_ActiveMomentum_1764331310.pdf', file: 'samco_active_momentum_sid.pdf' },
  { amc: 'helios-mf', code: '152137', url: 'https://www.heliosmf.in/wp-content/uploads/2024/05/SID-Helios-Flexi-Cap-Fund.pdf', file: 'helios_flexicap_sid.pdf' },
  { amc: 'zerodha-case-mf', code: '152327', url: 'https://assets.zerodhafundhouse.com/offer-documents/sid/Zerodha%20Nifty%201D%20Rate%20Liquid%20ETF%20-%20SID.pdf', file: 'zerodha_liquid_etf_sid.pdf' },
  { amc: 'capitalmind-mf', code: '153739', url: 'https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf', file: 'capitalmind_flexicap_sid.pdf', referer: 'https://capitalmindmf.com/flexicap-fund.html' },
  { amc: 'monarch-mf', code: '154705', url: 'https://www.monarchamc.in/uploads/SID_Monarch_Overnight_Fund_268532c8f1.pdf', file: 'monarch_overnight_sid.pdf' },
  { amc: 'nippon-mf', code: '109472', url: 'https://mf.nipponindiaim.com/FundsAndPerformance/ProductNotes/NipponIndia-Corporate-Bond-Fund-Jun-2026.pdf', file: 'nippon_corp_bond_product_note.pdf' }
];

async function downloadAll() {
  const outDir = path.resolve('backend/data/evidence-task6');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  for (const t of targets) {
    const dest = path.join(outDir, t.file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`[${t.amc}] Already exists: ${t.file} (${fs.statSync(dest).size} bytes)`);
      continue;
    }
    console.log(`[${t.amc}] Downloading ${t.url}...`);
    try {
      const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/pdf,*/*'
      };
      if (t.referer) headers['Referer'] = t.referer;
      const res = await fetch(t.url, { headers });
      if (res.status === 200) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(dest, buf);
        console.log(`[${t.amc}] Saved ${t.file} (${buf.length} bytes)`);
      } else {
        console.log(`[${t.amc}] FAILED HTTP ${res.status}`);
      }
    } catch(e) {
      console.log(`[${t.amc}] ERROR: ${e.message}`);
    }
  }
}

downloadAll().catch(console.error);
