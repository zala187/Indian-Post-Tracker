const cheerio = require('../backend/node_modules/cheerio');

async function searchNipponSid() {
  console.log('Searching Nippon statutory SID...');
  const res = await fetch('https://mf.nipponindiaim.com/InvestorServices/SchemeInformationDocuments', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  console.log('Status:', res.status);
  const html = await res.text();
  const $ = cheerio.load(html);
  $('a').each((i, el) => {
    const href = $(el).attr('href') || '';
    const text = $(el).text().trim();
    if (href.toLowerCase().includes('corporate-bond') || text.toLowerCase().includes('corporate bond') || (href.toLowerCase().includes('.pdf') && text.toLowerCase().includes('bond'))) {
      console.log(`[Nippon Link] ${text} -> ${href}`);
    }
  });
}

searchNipponSid().catch(console.error);
