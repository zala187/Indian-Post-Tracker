async function checkZerodha() {
  const r = await fetch('https://www.zerodhafundhouse.com/resources/disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  console.log('Status:', r.status, 'URL:', r.url);
  const text = await r.text();
  console.log('Length:', text.length);
  const files = text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx?|csv|pdf)/gi) || [];
  console.log('Files count:', files.length);
  const xlsx = files.filter(f => /\.(?:xlsx?|csv)/i.test(f));
  console.log('Xlsx count:', xlsx.length);
  console.log('Sample files:', (xlsx.length ? xlsx : files).slice(0, 20));
  const rel = text.match(/href="([^"]+)"/gi) || [];
  const clean = rel.map(h => h.slice(6, -1)).filter(h => /portfolio|download|disclosure/i.test(h));
  console.log('Relevant clean hrefs:', clean.slice(0, 20));
}

checkZerodha().catch(console.error);
