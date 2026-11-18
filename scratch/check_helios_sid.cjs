const cheerio = require('../backend/node_modules/cheerio');

async function checkHeliosSid() {
  const res = await fetch('https://www.heliosmf.in/sid', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  $('a').each((i, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (href.toLowerCase().includes('flexi') || text.toLowerCase().includes('flexi')) {
      console.log(`[Helios SID page] ${text} -> ${href}`);
    }
  });
}

checkHeliosSid().catch(console.error);
