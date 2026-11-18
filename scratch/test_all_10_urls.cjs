const zlib = require('zlib');

const urls = [
  { amc: 'tata-mf', code: '119421', url: 'https://www.tatamutualfund.com/system/files/2025-12/Tata%20Money%20Market%20Fund-SID.pdf' },
  { amc: 'baroda-bnp-paribas-mf', code: '148475', url: 'https://www.barodabnpparibasmf.in/assets/download_documents/Baroda_BNP_Paribas_Large_and_Mid_Cap_Fund_20636.pdf' },
  { amc: 'dsp-mf', code: '103349', url: 'https://www.dspim.com/media/pages/downloads/8df14d1f53-1757771717/sid-dsp-liquidity-fund-nov24.pdf' },
  { amc: 'quantum-mf', code: '103491', url: 'https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102' },
  { amc: 'samco-mf', code: '151753', url: 'https://www.samcomf.com/amc-document-download/KIM_ActiveMomentum_1764331310.pdf' },
  { amc: 'helios-mf', code: '152137', url: 'https://www.heliosmf.in/downloads/Helios_Flexi_Cap_Fund_SID.pdf' },
  { amc: 'zerodha-case-mf', code: '152327', url: 'https://assets.zerodhafundhouse.com/offer-documents/sid/Zerodha%20Nifty%201D%20Rate%20Liquid%20ETF%20-%20SID.pdf' },
  { amc: 'capitalmind-mf', code: '153739', url: 'https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf' },
  { amc: 'monarch-mf', code: '154705', url: 'https://www.monarchamc.in/forms-downloads/scheme-documents/scheme-information-document/Monarch_Overnight_Fund_SID.pdf' },
  { amc: 'nippon-mf', code: '109472', url: 'https://mf.nipponindiaim.com/FundsAndPerformance/ProductNotes/NipponIndia-Corporate-Bond-Fund-Jun-2026.pdf' }
];

async function testAll() {
  for (const item of urls) {
    try {
      const res = await fetch(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/pdf,text/html,*/*'
        }
      });
      const ct = res.headers.get('content-type') || '';
      const cl = res.headers.get('content-length') || '';
      console.log(`[${item.amc}] HTTP ${res.status} | CT: ${ct.slice(0, 30)} | Len: ${cl} | URL: ${item.url}`);
    } catch(e) {
      console.log(`[${item.amc}] ERROR: ${e.message}`);
    }
  }
}

testAll().catch(console.error);
