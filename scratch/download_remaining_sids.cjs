const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const targets = [
  {
    name: 'groww_elss_sid.pdf',
    url: 'https://assets-netstorage.growwmf.in/compliance_docs/Downloads/SID/Equity%20Funds/Groww%20ELSS%20Tax%20Saver%20Fundx.pdf'
  },
  {
    name: 'groww_largecap_sid.pdf',
    url: 'https://assets-netstorage.growwmf.in/compliance_docs/Downloads/SID/Equity%20Funds/Groww%20Large%20Cap%20Fund.pdf'
  },
  {
    name: 'sbi_largecap_sid.pdf',
    url: 'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-bluechip-fund.pdf'
  },
  {
    name: 'sbi_largemidcap_sid.pdf',
    url: 'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-large-and-midcap-fund.pdf'
  },
  {
    name: 'sbi_focused_sid.pdf',
    url: 'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-focused-equity-fund.pdf'
  },
  {
    name: 'motilal_nasdaq100_sid.pdf',
    url: 'https://www.motilaloswalmf.com/content/dam/motilal-mf/sid/2026/may/SID_Motilal%20Oswal%20Nasdaq%20100%20Fund%20of%20Fund.pdf'
  },
  {
    name: 'hdfc_top100_sid.pdf',
    url: 'https://files.hdfcfund.com/s3fs-public/SID/2023-04/SID-HDFC%20Top%20100%20Fund%20dated%20April%2028%2C%202023.pdf'
  },
  {
    name: 'hdfc_midcap_sid.pdf',
    url: 'https://files.hdfcfund.com/s3fs-public/SID/HDFC_Mid_Cap_Opportunities_Fund_SID.pdf'
  }
];

async function downloadAllTargets() {
  const outDir = path.resolve('backend/data/evidence-closure-task25g');
  const results = [];

  for (const t of targets) {
    console.log(`Downloading ${t.name}...`);
    try {
      const res = await fetch(t.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/pdf,*/*'
        }
      });
      console.log(`${t.name}: status=${res.status}`);
      if (!res.ok) {
        results.push({ name: t.name, status: res.status, error: res.statusText, url: t.url });
        continue;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const dest = path.join(outDir, t.name);
      fs.writeFileSync(dest, buffer);
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');
      console.log(`Saved ${t.name}: ${buffer.length} bytes, SHA-256: ${hash}`);
      results.push({ name: t.name, status: 200, size: buffer.length, sha256: hash, path: dest, url: t.url });
    } catch (e) {
      console.error(`Error ${t.name}:`, e.message);
      results.push({ name: t.name, error: e.message, url: t.url });
    }
  }

  fs.writeFileSync('scratch/remaining_sids_downloads.json', JSON.stringify(results, null, 2));
}

downloadAllTargets();
