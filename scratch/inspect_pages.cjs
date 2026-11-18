const fs = require('fs');

async function inspectHtml(name, url) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      signal: AbortSignal.timeout(10000)
    });
    const text = await res.text();
    console.log(`\n=== ${name} (${url}) ===`);
    // Find any links containing portfolio or xls or download
    const matches = text.match(/href="([^"]*portfolio[^"]*)"/gi) || [];
    console.log('Portfolio hrefs:', matches.slice(0, 10));
    const allHrefs = text.match(/href="([^"]*)"/gi) || [];
    const dlHrefs = allHrefs.filter(h => /download|document|upload|file|sheet|statutory/i.test(h));
    console.log('Download/Doc hrefs:', dlHrefs.slice(0, 10));
    // Find any api endpoints or JSON in scripts
    const apis = text.match(/\/api\/[^"'\s]+/gi) || [];
    console.log('APIs found:', apis.slice(0, 10));
  } catch (err) {
    console.log(`[${name}] error: ${err.message}`);
  }
}

async function main() {
  await inspectHtml('Trust MF', 'https://www.trustmf.com/downloads');
  await inspectHtml('Taurus MF', 'https://www.taurusmutualfund.com/monthly-portfolio');
  await inspectHtml('NJ MF', 'https://www.njmutualfund.com/downloads/portfolio-disclosure');
  await inspectHtml('WhiteOak MF', 'https://mf.whiteoakamc.com/regulatory-disclosures');
}

main().catch(console.error);
