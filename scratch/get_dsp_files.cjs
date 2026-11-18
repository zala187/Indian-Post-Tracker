const fs = require('fs');

async function getDspFiles() {
  const res = await fetch('https://www.dspim.com/mandatory-disclosures/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await res.text();
  const links = Array.from(new Set(html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));
  console.log(`Total DSP Excel links: ${links.length}`);
  
  // Categorize links by keywords
  const monthlyPortfolios = links.filter(l => l.includes('portfolio') || l.includes('isin'));
  console.log(`Monthly/fortnightly portfolio links: ${monthlyPortfolios.length}`);
  
  const byMonth = {};
  monthlyPortfolios.forEach(l => {
    const fn = l.split('/').pop();
    let m = 'other';
    if (fn.includes('oct-2026') || fn.includes('october-2026') || fn.includes('oct2026')) m = 'Oct 2026';
    else if (fn.includes('sep-2026') || fn.includes('september-2026') || fn.includes('sep2026')) m = 'Sep 2026';
    else if (fn.includes('aug-2026') || fn.includes('august-2026')) m = 'Aug 2026';
    byMonth[m] = (byMonth[m] || 0) + 1;
  });
  console.log('DSP files by month:', byMonth);

  console.log('\nSample DSP files:');
  monthlyPortfolios.slice(0, 15).forEach(l => console.log(' ', l));

  fs.writeFileSync('scratch/dsp_links.json', JSON.stringify(monthlyPortfolios, null, 2));
}

getDspFiles().catch(console.error);
