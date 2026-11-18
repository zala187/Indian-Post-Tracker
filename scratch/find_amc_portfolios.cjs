const fs = require('fs');

async function testUrl(name, url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      redirect: 'follow'
    });
    if (res.status !== 200) return { name, url, status: res.status };
    const html = await res.text();
    
    // Look for Excel, CSV, or ZIP links
    const matches = Array.from(new Set(html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip)/gi) || []));
    const relMatches = Array.from(new Set(html.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip))["']/gi) || []));
    
    // Look for keywords
    const has2026 = html.includes('2026');
    const hasPortfolio = html.toLowerCase().includes('portfolio');

    return {
      name,
      url: res.url,
      status: res.status,
      htmlLen: html.length,
      filesCount: matches.length + relMatches.length,
      sampleFiles: [...matches, ...relMatches].slice(0, 5),
      has2026,
      hasPortfolio
    };
  } catch (err) {
    return { name, url, status: 'ERR', error: err.message };
  }
}

async function run() {
  const targets = [
    ['Trust MF', 'https://www.trustmf.com/downloads/portfolio-disclosures'],
    ['Bank of India MF', 'https://www.boimf.in/downloads/portfolio-disclosures'],
    ['ITI MF', 'https://www.itiamc.com/downloads/portfolio-disclosures'],
    ['Mahindra Manulife', 'https://www.mahindramanulife.com/downloads/portfolio-disclosures'],
    ['Quant MF', 'https://quantmutual.com/statutory-disclosures'],
    ['Sundaram MF', 'https://www.sundarammutual.com/downloads/portfolio'],
    ['Invesco MF', 'https://www.invescomutualfund.com/literature-and-form?tab=Portfolio'],
    ['JM Financial MF', 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures'],
    ['Union MF', 'https://www.unionmf.com/downloads/portfolio-disclosures'],
    ['Navi MF', 'https://navi.com/mutual-fund/statutory-disclosures'],
    ['Shriram MF', 'https://www.shrirammf.in/statutory-disclosures'],
    ['Taurus MF', 'https://www.taurusmutualfund.com/downloads/portfolio-disclosures'],
    ['WhiteOak MF', 'https://mf.whiteoaktcapital.com/statutory-disclosures'],
    ['360 ONE MF', 'https://www.360.one/asset-management/mutual-fund/statutory-disclosures'],
    ['Quantum MF', 'https://www.quantumamc.com/statutory-disclosures'],
    ['Bandhan Summary', 'https://bandhanmutual.com/downloads/portfolio-summary'],
    ['UTI Downloads', 'https://www.utimf.com/forms-and-downloads'],
    ['Kotak Downloads', 'https://www.kotakmf.com/downloads'],
    ['Mirae Downloads', 'https://www.miraeassetmf.co.in/downloads'],
    ['Edelweiss Downloads', 'https://www.edelweissmf.com/downloads']
  ];

  for (const [name, url] of targets) {
    const res = await testUrl(name, url);
    console.log(`[${res.name}] HTTP ${res.status} | Files: ${res.filesCount || 0} | 2026: ${res.has2026} | Portfolio: ${res.hasPortfolio}`);
    if (res.sampleFiles && res.sampleFiles.length > 0) {
      console.log('   Sample:', res.sampleFiles[0]);
    }
  }
}

run().catch(console.error);
