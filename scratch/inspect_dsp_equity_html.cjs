const fs = require('fs');

async function inspectHtml() {
  const res = await fetch('https://www.dspim.com/mandatory-disclosures/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const html = await res.text();
  
  // Find occurrences of equity
  let idx = 0;
  let count = 0;
  while ((idx = html.toLowerCase().indexOf('equity', idx)) !== -1 && count < 10) {
    console.log('--- Occurrence ' + (count + 1) + ' ---');
    console.log(html.substring(Math.max(0, idx - 100), Math.min(html.length, idx + 200)));
    idx += 6;
    count++;
  }
}
inspectHtml();
