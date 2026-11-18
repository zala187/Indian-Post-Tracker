const cheerio = require('../backend/node_modules/cheerio');

async function checkNipponDownloads() {
  console.log('Checking Nippon downloads page...');
  try {
    const res = await fetch('https://mf.nipponindiaim.com/investor-service/downloads', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const html = await res.text();
    const $ = cheerio.load(html);
    $('a').each((i, el) => {
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();
      if (href.toLowerCase().includes('.pdf') || text.toLowerCase().includes('sid') || text.toLowerCase().includes('bond') || href.toLowerCase().includes('sid')) {
        console.log(`[Nippon Download] ${text} -> ${href}`);
      }
    });
  } catch(e) {
    console.log('Error:', e.message);
  }
}

checkNipponDownloads().catch(console.error);
