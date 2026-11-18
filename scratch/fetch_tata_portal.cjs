const fs = require('fs');

async function searchTata() {
  const urls = [
    'https://www.tatamutualfund.com/downloads/portfolio',
    'https://www.tatamutualfund.com/schemes-related/portfolio',
    'https://www.tatamutualfund.com/portfolios',
    'https://www.tatamutualfund.com/downloads/risk-o-meter'
  ];

  for (const url of urls) {
    try {
      console.log('Fetching:', url);
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });
      console.log('Status:', res.status);
      if (res.ok) {
        const text = await res.text();
        console.log('Length:', text.length);
        const xlsxLinks = Array.from(new Set(text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));
        console.log('XLSX links found:', xlsxLinks.length);
        if (xlsxLinks.length > 0) {
          console.log('Sample links:', xlsxLinks.slice(0, 5));
        }
      }
    } catch (e) {
      console.error('Error fetching ' + url + ':', e.message);
    }
  }
}

searchTata();
