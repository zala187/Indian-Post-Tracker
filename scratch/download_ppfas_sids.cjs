const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function downloadPpfas() {
  const base = 'https://amc.ppfas.com';
  const files = [
    { name: 'ppfas_flexicap_sid.pdf', url: 'https://amc.ppfas.com/downloads/parag-parikh-flexi-cap-fund/SID_PPFCF.pdf' },
    { name: 'ppfas_liquid_sid.pdf', url: 'https://amc.ppfas.com/downloads/parag-parikh-liquid-fund/sid-parag-parikh-liquid-fund.pdf' },
    { name: 'ppfas_elss_sid.pdf', url: 'https://amc.ppfas.com/downloads/parag-parikh-tax-saver-fund/sid-parag-parikh-tax-saver-fund.pdf' },
    { name: 'ppfas_conservative_hybrid_sid.pdf', url: 'https://amc.ppfas.com/downloads/parag-parikh-conservative-hybrid-fund/sid-parag-parikh-conservative-hybrid-fund.pdf' }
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

  fs.writeFileSync('scratch/ppfas_downloads.json', JSON.stringify(results, null, 2));
}

downloadPpfas();
