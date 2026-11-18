const fs = require('fs');

async function checkAmcPages() {
  const candidates = [
    { code: 'bandhan-mf', name: 'Bandhan', url: 'https://bandhanmutual.com/statutory-disclosures/monthly-portfolio' },
    { code: 'kotak-mf', name: 'Kotak', url: 'https://www.kotakmf.com/statutory-disclosures/portfolio-disclosures' },
    { code: 'uti-mf', name: 'UTI', url: 'https://www.utimf.com/statutory-disclosures/portfolio-disclosures' },
    { code: 'dsp-mf', name: 'DSP', url: 'https://www.dspim.com/mandatory-disclosures/portfolio-disclosures' },
    { code: 'mirae-mf', name: 'Mirae', url: 'https://www.miraeassetmf.co.in/downloads/portfolio-disclosure' },
    { code: 'canara-robeco-mf', name: 'Canara Robeco', url: 'https://www.canararobeco.com/statutory-disclosures/portfolio-disclosures' },
    { code: 'quant-mf', name: 'Quant', url: 'https://quantmutual.com/statutory-disclosures' },
    { code: 'edelweiss-mf', name: 'Edelweiss', url: 'https://www.edelweissmf.com/statutory/portfolio-disclosures' }
  ];

  for (const c of candidates) {
    try {
      console.log(`\nChecking ${c.name} (${c.url})...`);
      const res = await fetch(c.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        }
      });
      console.log(`  HTTP status: ${res.status}`);
      if (res.status === 200) {
        const text = await res.text();
        console.log(`  HTML length: ${text.length}`);
        // Search for .xlsx, .xls, .csv or links
        const xlsxMatches = text.match(/https?:\/\/[^"'\s]+\.(?:xlsx|xls|csv)/gi) || [];
        const relativeXlsMatches = text.match(/["']([^"'\s]+\.(?:xlsx|xls|csv))["']/gi) || [];
        console.log(`  Direct xls/xlsx links found: ${xlsxMatches.length + relativeXlsMatches.length}`);
        if (xlsxMatches.length > 0) {
          console.log(`  Sample direct:`, xlsxMatches.slice(0, 3));
        }
        if (relativeXlsMatches.length > 0) {
          console.log(`  Sample relative:`, relativeXlsMatches.slice(0, 3));
        }

        // Also search for keywords like "September 2026", "October 2026", "portfolio"
        const octMatch = text.match(/(?:October|Oct|September|Sep)[^<>\n]{0,30}2026/gi) || [];
        if (octMatch.length > 0) {
          console.log(`  Date mentions:`, Array.from(new Set(octMatch)).slice(0, 5));
        }
      }
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
  }
}

checkAmcPages().catch(console.error);
