const fs = require('fs');

async function searchDsp() {
  try {
    const res = await fetch('https://www.dspim.com/mandatory-disclosures/portfolio-disclosures', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    console.log('Status:', res.status);
    const html = await res.text();
    console.log('HTML length:', html.length);
    const allLinks = Array.from(new Set(html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|pdf)/gi) || []));
    console.log('Total file links:', allLinks.length);
    const equity = allLinks.filter(l => l.toLowerCase().includes('equity'));
    console.log('Equity links:', equity);
    const oct = allLinks.filter(l => l.toLowerCase().includes('oct') && l.toLowerCase().includes('2026'));
    console.log('Oct 2026 links:', oct);
    
    // check words in html
    console.log('Does HTML contain "equity"?', html.toLowerCase().includes('equity'));
    console.log('Does HTML contain "debt"?', html.toLowerCase().includes('debt'));
  } catch(e) {
    console.error('Fetch error:', e.message);
  }
}
searchDsp();
