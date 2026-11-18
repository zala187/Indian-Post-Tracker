const fs = require('fs');

async function testAmcDownloads() {
  const amcs = [
    { code: 'uti-mf', name: 'UTI', url: 'https://www.utimf.com/statutory-disclosures/portfolio-disclosures' },
    { code: 'quant-mf', name: 'Quant', url: 'https://quantmutual.com/statutory-disclosures' },
    { code: 'invesco-mf', name: 'Invesco', url: 'https://www.invescomutualfund.com/literature-and-form?tab=Portfolio' },
    { code: 'sundaram-mf', name: 'Sundaram', url: 'https://www.sundarammutual.com/downloads/portfolio' },
    { code: 'jm-financial-mf', name: 'JM Financial', url: 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures' },
    { code: 'union-mf', name: 'Union', url: 'https://www.unionmf.com/downloads/portfolio-disclosures' },
    { code: 'bank-of-india-mf', name: 'Bank of India', url: 'https://www.boimf.in/downloads/portfolio-disclosures' },
    { code: 'iti-mf', name: 'ITI', url: 'https://www.itiamc.com/downloads/portfolio-disclosures' },
    { code: 'trust-mf', name: 'Trust', url: 'https://www.trustmf.com/downloads/portfolio-disclosures' },
    { code: '360-one-mf', name: '360 ONE', url: 'https://www.360.one/asset-management/mutual-fund/statutory-disclosures' },
    { code: 'quantum-mf', name: 'Quantum', url: 'https://www.quantumamc.com/statutory-disclosures' },
    { code: 'shriram-mf', name: 'Shriram', url: 'https://www.shrirammf.in/statutory-disclosures' },
    { code: 'taurus-mf', name: 'Taurus', url: 'https://www.taurusmutualfund.com/downloads/portfolio-disclosures' }
  ];

  for (const a of amcs) {
    try {
      const res = await fetch(a.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      console.log(`[${a.name}] HTTP ${res.status}`);
      if (res.status === 200) {
        const text = await res.text();
        const files = Array.from(new Set(text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || []));
        const relativeFiles = Array.from(new Set(text.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv))["']/gi) || []));
        console.log(`  Found: ${files.length} direct, ${relativeFiles.length} relative`);
        if (files.length > 0) {
          console.log(`  Sample direct:`, files.slice(0, 3));
        }
        if (relativeFiles.length > 0) {
          console.log(`  Sample relative:`, relativeFiles.slice(0, 3));
        }
      }
    } catch (e) {
      console.log(`[${a.name}] ERR: ${e.message}`);
    }
  }
}

testAmcDownloads().catch(console.error);
