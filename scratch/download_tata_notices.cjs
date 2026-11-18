const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const downloads = [
  {
    name: 'tata_ibx_gilt_2026_merger_notice.pdf',
    url: 'https://www.tatamutualfund.com/system/files/2026-01/Notice_Cum_Addendum_Merger_of_Crisil_IBX_into_TSTBF_090126.pdf'
  },
  {
    name: 'tata_quant_merger_notice.pdf',
    url: 'https://www.tatamutualfund.com/system/files/2025-02/Corrigendum_Scheme_Merger_TQF_TFCF_170225.pdf'
  },
  {
    name: 'tata_pharma_benchmark_revision_addendum.pdf',
    url: 'https://www.tatamutualfund.com/system/files/2025-08/Addendum%20-%20Change%20in%20Benchmark_TIPHF.pdf'
  }
];

function downloadFile(item) {
  return new Promise((resolve, reject) => {
    const dest = path.resolve('backend/data/evidence-closure-task25g', item.name);
    console.log(`Downloading ${item.name} from ${item.url}...`);
    
    https.get(item.url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        console.log(`Redirecting to ${res.headers.location}`);
        https.get(res.headers.location, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res2) => {
          handleStream(res2, dest, resolve, reject);
        });
      } else {
        handleStream(res, dest, resolve, reject);
      }
    }).on('error', reject);
  });
}

function handleStream(res, dest, resolve, reject) {
  if (res.statusCode !== 200) {
    return reject(new Error(`Failed with status code ${res.statusCode}`));
  }
  const file = fs.createWriteStream(dest);
  res.pipe(file);
  file.on('finish', () => {
    file.close(() => {
      const buffer = fs.readFileSync(dest);
      const hash = crypto.createHash('sha256').update(buffer).digest('hex');
      console.log(`Saved ${path.basename(dest)}: ${buffer.length} bytes | SHA-256: ${hash}`);
      resolve({ file: path.basename(dest), size: buffer.length, hash });
    });
  });
}

async function main() {
  for (const item of downloads) {
    try {
      await downloadFile(item);
    } catch (err) {
      console.error(`Error downloading ${item.name}:`, err.message);
    }
  }
}

main();
