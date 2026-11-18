const axios = require('axios');
const cheerio = require('cheerio');

async function parseAmfiTerHtml() {
  try {
    const res = await axios.get('https://www.amfiindia.com/ter-of-mf-schemes', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 15000
    });
    const $ = cheerio.load(res.data);
    console.log('Forms found:', $('form').length);
    $('form').each((i, el) => {
      console.log(`Form ${i} action:`, $(el).attr('action'), 'method:', $(el).attr('method'));
    });

    // Check selects
    $('select').each((i, el) => {
      console.log(`Select ${i} name:`, $(el).attr('name'), 'id:', $(el).attr('id'));
      const opts = $(el).find('option').map((j, opt) => $(opt).text().trim()).get();
      console.log(`  Sample options:`, opts.slice(0, 5));
    });

    // Search scripts for AJAX endpoints
    $('script').each((i, el) => {
      const text = $(el).html() || '';
      if (text.includes('TER') || text.includes('Expense') || text.includes('url:')) {
        const lines = text.split('\n').filter(l => l.includes('url:') || l.includes('action') || l.includes('POST') || l.includes('GET'));
        if (lines.length > 0) {
          console.log(`Script ${i} relevant lines:`, lines.slice(0, 5));
        }
      }
    });
  } catch (e) {
    console.log('Error:', e.message);
  }
}

parseAmfiTerHtml();
