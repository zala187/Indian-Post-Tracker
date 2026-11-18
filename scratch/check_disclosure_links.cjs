const list = [
  { code: 'jm-financial-mf', url: 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures' },
  { code: 'canara-robeco-mf', url: 'https://www.canararobeco.com/statutory-disclosures/portfolio-disclosures' },
  { code: 'bank-of-india-mf', url: 'https://www.boimf.in/downloads/portfolio-disclosures' },
  { code: 'taurus-mf', url: 'https://www.taurusmutualfund.com/downloads/portfolio-disclosures' },
  { code: 'trust-mf', url: 'https://www.trustmf.com/downloads/portfolio-disclosures' },
  { code: 'iti-mf', url: 'https://www.itiamc.com/downloads/portfolio-disclosures' },
  { code: 'mirae-mf', url: 'https://www.miraeassetmf.co.in/downloads/portfolio-disclosure' },
  { code: 'quant-mf', url: 'https://quantmutual.com/statutory-disclosures' },
  { code: 'edelweiss-mf', url: 'https://www.edelweissmf.com/statutory/portfolio-disclosures' },
  { code: 'sundaram-mf', url: 'https://www.sundarammutual.com/downloads/portfolio' }
];

async function check() {
  for (const item of list) {
    try {
      const res = await fetch(item.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        redirect: 'follow',
        signal: AbortSignal.timeout(8000)
      });
      console.log(`[${item.code}] status: ${res.status}, url: ${res.url}`);
      const text = await res.text();
      const xlsxMatches = text.match(/https?:\/\/[^"'\s]+\.(?:xlsx?|csv)/gi) || [];
      console.log(`   Found ${xlsxMatches.length} spreadsheets. Samples:`, xlsxMatches.slice(0, 3));
    } catch (e) {
      console.log(`[${item.code}] error: ${e.message}`);
    }
  }
}

check();
