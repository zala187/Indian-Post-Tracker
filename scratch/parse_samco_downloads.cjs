const axios = require('../backend/node_modules/axios');
const cheerio = require('../backend/node_modules/cheerio');

async function parseDownloads() {
  const res = await axios.get('https://www.samcomf.com/downloads', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    timeout: 10000
  });
  const $ = cheerio.load(res.data);
  const links = [];
  $('a').each((i, el) => {
    const href = $(el).attr('href');
    const text = $(el).text().trim();
    if (href && (/factsheet|portfolio|benchmark|sid|kim/i.test(href) || /factsheet|benchmark/i.test(text))) {
      links.push({ text: text.slice(0, 60), href });
    }
  });
  console.log(`Found ${links.length} relevant links on samco downloads:`);
  console.table(links.slice(0, 20));
}

parseDownloads().catch(console.error);
