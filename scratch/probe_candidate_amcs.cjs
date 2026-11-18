const fs = require('fs');

async function probeUrl(name, url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000)
    });
    console.log(`[${name}] status: ${res.status}, final URL: ${res.url}`);
    const text = await res.text();
    // Look for xlsx, xls, csv, or portfolio links
    const matches = Array.from(new Set(text.match(/https?:\/\/[^"'\s]+\.(?:xlsx?|csv)/gi) || []));
    console.log(`[${name}] found ${matches.length} direct spreadsheet links.`);
    if (matches.length > 0) {
      console.log(`[${name}] Samples:`, matches.slice(0, 5));
    }
    // Also look for relative spreadsheet links
    const relMatches = Array.from(new Set(text.match(/href="([^"]+\.(?:xlsx?|csv))"/gi) || [])).map(m => m.slice(6, -1));
    if (relMatches.length > 0) {
      console.log(`[${name}] Rel samples:`, relMatches.slice(0, 5));
    }
  } catch (err) {
    console.log(`[${name}] error: ${err.message}`);
  }
}

async function main() {
  await probeUrl('Trust MF', 'https://www.trustmf.com/statutory-disclosures');
  await probeUrl('Trust MF Downloads', 'https://www.trustmf.com/downloads');
  await probeUrl('Shriram MF', 'https://www.shrirammf.in/statutory-disclosures');
  await probeUrl('Shriram MF Portfolio', 'https://www.shrirammf.in/monthly-portfolio');
  await probeUrl('Taurus MF', 'https://www.taurusmutualfund.com/monthly-portfolio');
  await probeUrl('Taurus MF Statutory', 'https://www.taurusmutualfund.com/statutory-disclosures');
  await probeUrl('NJ MF', 'https://www.njmutualfund.com/downloads/portfolio-disclosure');
  await probeUrl('Old Bridge MF', 'https://www.oldbridgemf.com/statutory-disclosures');
  await probeUrl('360 ONE MF', 'https://www.360.one/asset-management/mutual-fund/downloads/portfolio-disclosures');
  await probeUrl('WhiteOak MF', 'https://mf.whiteoakamc.com/regulatory-disclosures');
}

main().catch(console.error);
