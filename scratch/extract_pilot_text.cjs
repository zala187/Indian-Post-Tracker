const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const targets = [
  { amc: 'tata-mf', code: '119421', url: 'https://www.tatamutualfund.com/system/files/2025-12/Tata%20Money%20Market%20Fund-SID.pdf', file: 'tata_money_market_sid.pdf' },
  { amc: 'baroda-bnp-paribas-mf', code: '148475', url: 'https://www.barodabnpparibasmf.in/assets/download_documents/Baroda_BNP_Paribas_Large_and_Mid_Cap_Fund_20636.pdf', file: 'baroda_large_midcap_sid.pdf' },
  { amc: 'dsp-mf', code: '103349', url: 'https://www.dspim.com/media/pages/downloads/8df14d1f53-1757771717/sid-dsp-liquidity-fund-nov24.pdf', file: 'dsp_liquid_sid.pdf' },
  { amc: 'quantum-mf', code: '103491', url: 'https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102', file: 'quantum_value_fund_sid.pdf' },
  { amc: 'samco-mf', code: '151753', url: 'https://www.samcomf.com/amc-document-download/KIM_ActiveMomentum_1764331310.pdf', file: 'samco_active_momentum_sid.pdf' },
  { amc: 'zerodha-case-mf', code: '152327', url: 'https://assets.zerodhafundhouse.com/offer-documents/sid/Zerodha%20Nifty%201D%20Rate%20Liquid%20ETF%20-%20SID.pdf', file: 'zerodha_liquid_etf_sid.pdf' },
  { amc: 'nippon-mf', code: '109472', url: 'https://mf.nipponindiaim.com/FundsAndPerformance/ProductNotes/NipponIndia-Corporate-Bond-Fund-Jun-2026.pdf', file: 'nippon_corp_bond_product_note.pdf' }
];

async function extractStreams() {
  for (const t of targets) {
    console.log(`\n=================== [${t.amc} - ${t.code}] ===================`);
    try {
      const res = await fetch(t.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/pdf,*/*'
        }
      });
      const buf = Buffer.from(await res.arrayBuffer());
      console.log(`Downloaded ${buf.length} bytes`);
      const str = buf.toString('latin1');
      
      const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let match;
      let foundSnippets = [];
      let streamIdx = 0;
      
      while ((match = streamRegex.exec(str)) !== null) {
        streamIdx++;
        try {
          const dec = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
          const decStr = dec.toString('latin1');
          
          // Check for manager or exit load or scheme name
          const lower = decStr.toLowerCase();
          if (lower.includes('manager') || lower.includes('exit load') || lower.includes('somani') || lower.includes('chawla') || lower.includes('mundhra') || lower.includes('mathai') || lower.includes('sharma') || lower.includes('mehta') || lower.includes('mirajkar')) {
            // Find text strings
            const tjMatches = decStr.match(/\(([^)]+)\)\s*(?:Tj|'|")/g) || [];
            if (tjMatches.length > 0) {
              const text = tjMatches.map(m => m.replace(/^\((.*)\).*$/, '$1')).join(' ');
              if (text.length > 20) {
                foundSnippets.push(`Stream #${streamIdx}: ${text.slice(0, 300)}`);
              }
            }
          }
        } catch(e) {}
      }
      
      console.log(`Total relevant text streams found: ${foundSnippets.length}`);
      if (foundSnippets.length > 0) {
        console.log('Sample extracted text:');
        console.log(foundSnippets.slice(0, 3).join('\n---\n'));
      }
    } catch(err) {
      console.log(`Fetch error: ${err.message}`);
    }
  }
}

extractStreams().catch(console.error);
