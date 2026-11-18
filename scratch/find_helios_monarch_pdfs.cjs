const cheerio = require('../backend/node_modules/cheerio');

async function findLinks() {
  console.log('Finding Helios PDF links...');
  try {
    const res = await fetch('https://www.heliosmf.in/downloads/', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const html = await res.text();
    const $ = cheerio.load(html);
    $('a').each((i, el) => {
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();
      if (href.toLowerCase().includes('.pdf') || text.toLowerCase().includes('flexi') || text.toLowerCase().includes('sid')) {
        console.log(`[Helios] ${text} -> ${href}`);
      }
    });
  } catch(e) {
    console.log('Helios error:', e.message);
  }

  console.log('\nFinding Monarch PDF links...');
  try {
    const res = await fetch('https://www.monarchamc.in/forms-downloads/scheme-documents/scheme-information-document', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const html = await res.text();
    const $ = cheerio.load(html);
    $('a').each((i, el) => {
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();
      if (href.toLowerCase().includes('.pdf') || text.toLowerCase().includes('overnight') || text.toLowerCase().includes('sid')) {
        console.log(`[Monarch] ${text} -> ${href}`);
      }
    });
  } catch(e) {
    console.log('Monarch error:', e.message);
  }
}

findLinks().catch(console.error);
