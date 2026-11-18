const fs = require('fs');

async function testHdfc() {
  const url = 'https://www.hdfcfund.com/statutory-disclosure/offer-document-disclosures';
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    console.log('HDFC status:', res.status);
    const html = await res.text();
    console.log('HDFC HTML length:', html.length);
    const pdfs = Array.from(new Set(html.match(/[^\s"'<>]+\.pdf/gi) || []));
    console.log('PDFs found in HDFC:', pdfs.length);
    for (const p of pdfs.slice(0, 15)) console.log(' -', p);
  } catch(e) { console.error('HDFC error:', e.message); }
}
testHdfc();
