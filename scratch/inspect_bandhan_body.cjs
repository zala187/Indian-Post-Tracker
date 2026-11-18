const fs = require('fs');

async function inspectBandhanBody() {
  const r = await fetch('https://cmsnew.bandhanmutual.com/portfolio-summary-monthly-2026/', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  fs.writeFileSync('scratch/bandhan_2026.html', text);
  console.log('Saved bandhan_2026.html');
  const urls = text.match(/https?:\/\/[^"'\s<>\\]+/gi) || [];
  const wp = urls.filter(u => u.includes('uploads') || u.includes('download') || u.includes('portfolio'));
  console.log('WP/upload URLs count:', wp.length);
  console.log('Sample URLs:', wp.slice(0, 20));
}

inspectBandhanBody();
