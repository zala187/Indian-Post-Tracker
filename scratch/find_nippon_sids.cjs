const fs = require('fs');

async function findNipponSids() {
  const url = 'https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const text = await res.text();
  const pdfs = Array.from(new Set(text.match(/[^\s"'<>]+\.pdf/gi) || []));
  
  const targets = ['multi', 'growth', 'pharma', 'small'];
  const matches = {};
  for (const t of targets) matches[t] = [];

  for (const p of pdfs) {
    const lower = p.toLowerCase();
    for (const t of targets) {
      if (lower.includes(t)) {
        matches[t].push(p);
      }
    }
  }

  for (const t of targets) {
    console.log(`\nMatches for "${t}" (${matches[t].length}):`);
    for (const m of matches[t]) console.log(' -', m);
  }
}

findNipponSids();
