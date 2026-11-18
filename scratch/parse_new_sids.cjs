const fs = require('fs');
const zlib = require('zlib');

function parsePdf(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let pages = [];
  let pageNum = 0;
  
  while ((match = streamRegex.exec(str)) !== null) {
    const rawStream = Buffer.from(match[1], 'latin1');
    try {
      const decompressed = zlib.inflateSync(rawStream);
      const decStr = decompressed.toString('utf8');
      
      let textChunks = [];
      const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj)/gs;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(decStr)) !== null) {
        if (tjMatch[2] !== undefined) {
          textChunks.push(tjMatch[2]);
        } else if (tjMatch[1] !== undefined) {
          const subRegex = /\((.*?)\)/g;
          let subMatch;
          let innerWords = [];
          while ((subMatch = subRegex.exec(tjMatch[1])) !== null) {
            innerWords.push(subMatch[1]);
          }
          textChunks.push(innerWords.join(''));
        }
      }
      
      const pageText = textChunks.join(' ');
      if (pageText.length > 50) {
        pageNum++;
        pages.push({ pageNum, text: pageText });
      }
    } catch(e) {}
  }
  return pages;
}

const files = [
  { name: 'groww_elss_sid.pdf', mgr: 'anupam tiwari', exit: 'lock-in' },
  { name: 'groww_largecap_sid.pdf', mgr: 'anupam tiwari', exit: '30 days' },
  { name: 'sbi_largecap_sid.pdf', mgr: 'dinesh balachandran', exit: '0.25%' },
  { name: 'sbi_largemidcap_sid.pdf', mgr: 'saurabh pant', exit: '0.10%' },
  { name: 'sbi_focused_sid.pdf', mgr: 'rama iyer srinivasan', exit: '1.00%' },
  { name: 'hdfc_top100_sid.pdf', mgr: 'rahul baijal', exit: '1.00%' },
  { name: 'hdfc_midcap_sid.pdf', mgr: 'chirag setalvad', exit: '1.00%' },
  { name: 'motilal_nasdaq100_sid.pdf', mgr: 'swapnil mayekar', exit: '15 days' }
];

const results = {};

for (const f of files) {
  const p = `backend/data/evidence-closure-task25g/${f.name}`;
  const pages = parsePdf(p);
  console.log(`\n=================== ${f.name} (Pages: ${pages.length}) ===================`);
  
  let mgrPage = null;
  let exitPage = null;
  let planPage = null;
  let bmPage = null;

  for (const page of pages) {
    const lower = page.text.toLowerCase();
    if (!mgrPage && (lower.includes(f.mgr) || lower.includes('fund manager'))) {
      if (lower.includes(f.mgr)) {
        mgrPage = { page: page.pageNum, sample: page.text.replace(/\s+/g, ' ').slice(0, 200) };
      }
    }
    if (!exitPage && (lower.includes('load structure') || lower.includes('exit load'))) {
      if (lower.includes(f.exit) || lower.includes('redemption')) {
        exitPage = { page: page.pageNum, sample: page.text.replace(/\s+/g, ' ').slice(0, 200) };
      }
    }
    if (!planPage && (lower.includes('regular plan') && lower.includes('direct plan') && lower.includes('growth'))) {
      planPage = { page: page.pageNum, sample: page.text.replace(/\s+/g, ' ').slice(0, 150) };
    }
    if (!bmPage && (lower.includes('benchmark') && (lower.includes('bse') || lower.includes('nifty') || lower.includes('crisil')))) {
      bmPage = { page: page.pageNum, sample: page.text.replace(/\s+/g, ' ').slice(0, 150) };
    }
  }

  console.log('Manager Page:', mgrPage ? mgrPage.page : 'Not pinpointed');
  if (mgrPage) console.log('  Mgr Sample:', mgrPage.sample);
  console.log('Exit Load Page:', exitPage ? exitPage.page : 'Not pinpointed');
  if (exitPage) console.log('  Exit Sample:', exitPage.sample);
  console.log('Plan / Option Page:', planPage ? planPage.page : 'Not pinpointed');
  console.log('Benchmark Page:', bmPage ? bmPage.page : 'Not pinpointed');
  if (bmPage) console.log('  Bm Sample:', bmPage.sample);

  results[f.name] = { mgrPage, exitPage, planPage, bmPage };
}

fs.writeFileSync('scratch/parsed_new_sids.json', JSON.stringify(results, null, 2));
