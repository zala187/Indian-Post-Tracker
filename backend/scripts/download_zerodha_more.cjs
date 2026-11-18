const fs = require('fs');
const path = require('path');

const targetDir = path.resolve(__dirname, '../data/verified-disclosures');

async function download(url, filename) {
  const dest = path.join(targetDir, filename);
  if (fs.existsSync(dest)) return;
  const encodedUrl = encodeURI(url);
  console.log(`Downloading ${filename}...`);
  const res = await fetch(encodedUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  if (!res.ok) {
    console.error(`Error ${res.status} for ${url}`);
    return;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`Saved ${filename} (${(buf.length/1024).toFixed(1)} KB)`);
}

async function main() {
  const list = [
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZE100- Monthly Portfolio October 2026.xlsx', name: '49_zerodha_elss100_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZE150- Monthly Portfolio October 2026.xlsx', name: '49_zerodha_midcap150_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZESML- Monthly Portfolio October 2026.xlsx', name: '49_zerodha_smallcap250_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZEN50- Monthly Portfolio October 2026.xlsx', name: '49_zerodha_nifty50etf_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZELSS - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_elss_2026_10.xlsx' },
    { url: 'https://assets.zerodhafundhouse.com/statutory-reports/portfolio-disclosures/ZBSEN - Monthly Portfolio October 2026.xlsx', name: '49_zerodha_bse500_2026_10.xlsx' }
  ];
  for (const item of list) {
    await download(item.url, item.name);
  }
}

main().catch(console.error);
