const fs = require('fs');

async function inspectBoi() {
  const res = await fetch('https://www.boimf.in/downloads/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await res.text();
  fs.writeFileSync('scratch/boi.html', html);
  console.log('Saved boi.html, length:', html.length);

  const files = html.match(/[^"'\s<>]+\.(?:xlsx|xls|pdf|csv)/gi) || [];
  console.log('BOI files found:', files.length);
  const unique = Array.from(new Set(files));
  unique.forEach(f => console.log(' ', f));
}

inspectBoi().catch(console.error);
