const fs = require('fs');

async function inspectHtmlContent() {
  // Let's fetch Canara Robeco
  const crRes = await fetch('https://www.canararobeco.com/statutory-disclosures/scheme-monthly-portfolio', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const crText = await crRes.text();
  fs.writeFileSync('scratch/canara_robeco.html', crText);
  console.log('Canara Robeco saved. Analyzing...');

  // Search for anything with 'portfolio' or 'download' or '2026'
  const crMatches = crText.match(/href="([^"]*portfolio[^"]*)"/gi) || [];
  console.log('Canara Robeco portfolio hrefs:', crMatches.slice(0, 10));

  const crAllHrefs = crText.match(/href="([^"]+)"/gi) || [];
  const crDownloadHrefs = crAllHrefs.filter(h => h.includes('download') || h.includes('.xls') || h.includes('.xlsx') || h.includes('2026'));
  console.log('Canara Robeco download/2026 hrefs count:', crDownloadHrefs.length);
  console.log('Samples:', crDownloadHrefs.slice(0, 10));

  // Let's fetch Edelweiss
  const edelRes = await fetch('https://www.edelweissmf.com/statutory/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  const edelText = await edelRes.text();
  fs.writeFileSync('scratch/edelweiss.html', edelText);
  console.log('\nEdelweiss saved. Analyzing...');

  const edelAllHrefs = edelText.match(/href="([^"]+)"/gi) || [];
  const edelDownloadHrefs = edelAllHrefs.filter(h => h.includes('download') || h.includes('.xls') || h.includes('.xlsx') || h.includes('2026') || h.includes('portfolio'));
  console.log('Edelweiss download/portfolio hrefs count:', edelDownloadHrefs.length);
  console.log('Samples:', edelDownloadHrefs.slice(0, 10));
}

inspectHtmlContent().catch(console.error);
