const fs = require('fs');

async function checkInvesco() {
  const r = await fetch('https://www.invescomutualfund.com/literature-forms/monthly-holdings', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  fs.writeFileSync('scratch/invesco.html', html);
  console.log('Saved invesco.html');

  // Search for download links or script data
  const matches = html.match(/href="([^"]+)"/g) || [];
  console.log('Total hrefs in Invesco:', matches.length);
  const relevant = matches.filter(h => 
    h.toLowerCase().includes('download') || 
    h.toLowerCase().includes('portfolio') || 
    h.toLowerCase().includes('holding') ||
    h.toLowerCase().includes('.pdf') ||
    h.toLowerCase().includes('.xls')
  );
  console.log('Relevant hrefs count:', relevant.length);
  console.log('Samples:', relevant.slice(0, 15));
}

checkInvesco().catch(console.error);
