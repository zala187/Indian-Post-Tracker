const fs = require('fs');

async function findTataOct2026() {
  const res = await fetch('https://www.tatamutualfund.com/schemes-related/portfolio', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const text = await res.text();
  const allLinks = Array.from(new Set(text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));
  
  console.log(`Total Tata XLSX links: ${allLinks.length}`);
  
  const oct2026 = allLinks.filter(l => l.toLowerCase().includes('2026-11') || l.toLowerCase().includes('2026-10') || l.toLowerCase().includes('october%202026') || l.toLowerCase().includes('oct%202026'));
  console.log(`\nOctober 2026 / Nov 2026 links count: ${oct2026.length}`);
  for (const l of oct2026) {
    console.log(l);
  }

  const riskMeter = allLinks.filter(l => l.toLowerCase().includes('risk') || l.toLowerCase().includes('meter') || l.toLowerCase().includes('benchmark'));
  console.log(`\nRisk-O-Meter / Benchmark links count: ${riskMeter.length}`);
  for (const l of riskMeter) {
    console.log(l);
  }
}

findTataOct2026();
