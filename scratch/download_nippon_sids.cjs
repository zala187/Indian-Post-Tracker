const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function downloadNippon() {
  const files = [
    { name: 'nippon_multicap_sid.pdf', url: 'https://mf.nipponindiaim.com/InvestorServices/SIDEquity/NipponIndia-Multi-Cap-Fund.pdf' },
    { name: 'nippon_growth_midcap_sid.pdf', url: 'https://mf.nipponindiaim.com/InvestorServices/SIDEquity/NipponIndia-Growth-Mid-Cap-Fund.pdf' },
    { name: 'nippon_pharma_sid.pdf', url: 'https://mf.nipponindiaim.com/InvestorServices/SIDEquity/NipponIndia-Pharma-Fund.pdf' },
    { name: 'nippon_smallcap_sid.pdf', url: 'https://mf.nipponindiaim.com/InvestorServices/SIDEquity/NipponIndia-Small-Cap-Fund.pdf' }
  ];

  const outDir = path.resolve('backend/data/evidence-closure-task25g');
  const results = [];

  for (const f of files) {
    console.log(`Downloading ${f.name} from ${f.url}...`);
    try {
      const res = await fetch(f.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });
      if (!res.ok) {
        console.error(`Failed: ${res.status}`);
        continue;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const dest = path.join(outDir, f.name);
      fs.writeFileSync(dest, buffer);
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');
      console.log(`Saved ${f.name}: ${buffer.length} bytes, SHA-256: ${hash}`);
      results.push({ name: f.name, path: dest, size: buffer.length, sha256: hash, url: f.url });
    } catch (e) {
      console.error(`Error downloading ${f.name}:`, e.message);
    }
  }

  fs.writeFileSync('scratch/nippon_downloads.json', JSON.stringify(results, null, 2));
}

downloadNippon();
