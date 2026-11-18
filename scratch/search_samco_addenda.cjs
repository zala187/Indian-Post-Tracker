const cheerio = require('../backend/node_modules/cheerio');

async function searchSamcoAddenda() {
  console.log('Searching Samco notices/addenda...');
  const res = await fetch('https://www.samcomf.com/downloads', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  $('a').each((i, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (href.toLowerCase().includes('addendum') || text.toLowerCase().includes('addendum') || text.toLowerCase().includes('notice') || href.toLowerCase().includes('notice')) {
      console.log(`[Samco Link] ${text} -> ${href}`);
    }
  });
}

searchSamcoAddenda().catch(console.error);
