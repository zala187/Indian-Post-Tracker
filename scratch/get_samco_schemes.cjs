const fs = require('fs');

async function getSamcoSchemes() {
  const r = await fetch('https://www.samcomf.com/StatutoryDisclosure', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const allUrls = Array.from(new Set(html.match(/https:\/\/media\.samcomf\.com\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));
  console.log('Total Samco media Excel URLs:', allUrls.length);

  // Group by scheme name from filename
  const oct2026 = allUrls.filter(u => u.includes('31102026') || u.includes('30102026') || u.includes('15102026'));
  console.log('Oct 2026 files count:', oct2026.length);
  oct2026.slice(0, 15).forEach(u => console.log(' ', u));

  const sep2026 = allUrls.filter(u => u.includes('30092026') || u.includes('15092026'));
  console.log('Sep 2026 files count:', sep2026.length);
  sep2026.slice(0, 15).forEach(u => console.log(' ', u));
}

getSamcoSchemes().catch(console.error);
