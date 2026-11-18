const fs = require('fs');

async function getSamcoOct2026() {
  const r = await fetch('https://www.samcomf.com/StatutoryDisclosure', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const allUrls = Array.from(new Set(html.match(/https:\/\/media\.samcomf\.com\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));

  const monthlyOct2026 = allUrls.filter(u => 
    (u.toLowerCase().includes('october_2026') || u.toLowerCase().includes('31102026') || u.toLowerCase().includes('oct_2026') || u.toLowerCase().includes('oct2026')) &&
    u.toLowerCase().includes('portfolio')
  );

  console.log('Samco Monthly October 2026 portfolio files count:', monthlyOct2026.length);
  monthlyOct2026.forEach(u => console.log(' ', u));

  const monthlySep2026 = allUrls.filter(u => 
    (u.toLowerCase().includes('september_2026') || u.toLowerCase().includes('30092026') || u.toLowerCase().includes('sep_2026') || u.toLowerCase().includes('sep2026')) &&
    u.toLowerCase().includes('portfolio')
  );
  console.log('\nSamco Monthly September 2026 portfolio files count:', monthlySep2026.length);
  monthlySep2026.forEach(u => console.log(' ', u));
}

getSamcoOct2026().catch(console.error);
