const fs = require('fs');

async function testGroww() {
  const url = 'https://growwmf.com/downloads/sid-kim';
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    console.log('Groww status:', res.status);
    const html = await res.text();
    console.log('Groww HTML length:', html.length);
    const pdfs = Array.from(new Set(html.match(/[^\s"'<>]+\.pdf/gi) || []));
    console.log('PDFs found in Groww:', pdfs.length);
    for (const p of pdfs.slice(0, 10)) console.log(' -', p);
  } catch(e) { console.error('Groww error:', e.message); }
}
testGroww();
