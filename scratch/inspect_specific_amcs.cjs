const fs = require('fs');

async function inspectAmc(name, url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    console.log(`\n=== [${name}] HTTP ${res.status} ===`);
    if (res.status !== 200) return;
    const html = await res.text();
    console.log(`Length: ${html.length}`);

    // Look for all links that have .xls, .xlsx, .csv, or /download or /portfolio
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || []))
      .map(h => h.replace(/^href="/, '').replace(/"$/, ''));

    const interesting = links.filter(l => 
      l.toLowerCase().includes('portfolio') || 
      l.toLowerCase().includes('.xls') || 
      l.toLowerCase().includes('.csv') ||
      l.toLowerCase().includes('monthly') ||
      l.toLowerCase().includes('disclosure')
    );

    console.log(`Interesting links count: ${interesting.length}`);
    interesting.slice(0, 15).forEach(l => console.log(' ', l));
  } catch (err) {
    console.log(`[${name}] Error:`, err.message);
  }
}

async function main() {
  await inspectAmc('Quant', 'https://quantmutual.com/statutory-disclosures');
  await inspectAmc('Bank of India', 'https://www.boimf.in/downloads/portfolio-disclosures');
  await inspectAmc('Invesco', 'https://www.invescomutualfund.com/literature-and-form?tab=Portfolio');
  await inspectAmc('JM Financial', 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures');
  await inspectAmc('Mahindra Manulife', 'https://www.mahindramanulife.com/downloads/portfolio-disclosures');
}

main().catch(console.error);
