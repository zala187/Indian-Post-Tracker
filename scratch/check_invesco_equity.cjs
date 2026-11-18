const fs = require('fs');

async function checkInvescoEquity() {
  const r = await fetch('https://www.invescomutualfund.com/literature-forms/monthly-holdings/equity', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  fs.writeFileSync('scratch/invesco_equity.html', html);
  console.log('Saved invesco_equity.html, length:', html.length);

  const matches = html.match(/href="([^"]+)"/g) || [];
  console.log('Total hrefs in Invesco Equity:', matches.length);
  const files = matches.filter(h => 
    h.toLowerCase().includes('.xls') || 
    h.toLowerCase().includes('.xlsx') || 
    h.toLowerCase().includes('.pdf') ||
    h.toLowerCase().includes('.csv') ||
    h.toLowerCase().includes('download')
  );
  console.log('Files count:', files.length);
  files.slice(0, 20).forEach(f => console.log(' ', f));
}

checkInvescoEquity().catch(console.error);
