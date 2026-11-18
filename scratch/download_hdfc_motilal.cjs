const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const targets = [
  {
    name: 'hdfc_midcap_sid.pdf',
    url: 'https://files.hdfcfund.com/s3fs-public/SID/2024-06/SID%20-%20HDFC%20Mid-Cap%20Opportunities%20Fund%20dated%20June%2028%2C%202024.pdf'
  },
  {
    name: 'motilal_nasdaq100_sid.pdf',
    url: 'https://www.motilaloswalmf.com/content/dam/motilal-mf/downloads/mf/sid/2026/may/SID_Motilal%20Oswal%20Nasdaq%20100%20Fund%20of%20Fund.pdf'
  }
];

async function downloadBoth() {
  const outDir = path.resolve('backend/data/evidence-closure-task25g');
  for (const t of targets) {
    console.log(`Downloading ${t.name} from ${t.url}...`);
    try {
      const res = await fetch(t.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/pdf,*/*'
        }
      });
      console.log(`${t.name}: status=${res.status}`);
      if (!res.ok) {
        console.error(`Failed ${t.name}: ${res.statusText}`);
        continue;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const dest = path.join(outDir, t.name);
      fs.writeFileSync(dest, buffer);
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');
      console.log(`Saved ${t.name}: ${buffer.length} bytes, SHA-256: ${hash}`);
    } catch(e) {
      console.error(`Error ${t.name}:`, e.message);
    }
  }
}

downloadBoth();
