const fs = require('fs');

async function inspect(code, url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000)
    });
    const text = await res.text();
    console.log(`\n=== ${code} (${url}) ===`);
    console.log(`Length: ${text.length}`);
    
    // Look for any links ending in xls, xlsx, csv, or pdf
    const docLinks = text.match(/[^\s"'`]+\.(?:xlsx?|csv|pdf)/gi) || [];
    console.log(`Doc links found: ${docLinks.length}`);
    if (docLinks.length > 0) {
      console.log('Sample doc links:', docLinks.slice(0, 5));
    }
    
    // Look for api endpoints or script data
    const apiMatches = text.match(/(?:\/api\/|\/service\/|\/portal\/|\/cms\/)[^\s"'`]+/gi) || [];
    console.log(`API matches: ${apiMatches.length}`);
    if (apiMatches.length > 0) {
      console.log('Sample APIs:', apiMatches.slice(0, 5));
    }

    // Look for keywords like "Monthly Portfolio" or "Fortnightly"
    const occurrences = text.match(/(?:Monthly|Fortnightly|Statutory|Portfolio|Disclosure)/gi) || [];
    console.log(`Portfolio keyword occurrences: ${occurrences.length}`);
  } catch (e) {
    console.log(`[${code}] error: ${e.message}`);
  }
}

async function main() {
  await inspect('jm-financial-mf', 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures');
  await inspect('trust-mf', 'https://www.trustmf.com/downloads/portfolio-disclosures');
  await inspect('iti-mf', 'https://www.itiamc.com/downloads/portfolio-disclosures');
  await inspect('quant-mf', 'https://quantmutual.com/statutory-disclosures');
  await inspect('edelweiss-mf', 'https://www.edelweissmf.com/statutory/portfolio-disclosures');
}

main();
