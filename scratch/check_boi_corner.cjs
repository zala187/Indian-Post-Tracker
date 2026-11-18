async function checkBoiInvestorCorner() {
  const r = await fetch('https://www.boimf.in/investor-corner', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  console.log('BOI Investor Corner HTTP:', r.status);
  const html = await r.text();
  const files = html.match(/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || [];
  console.log('Excel files in BOI Investor Corner:', files.length);
  const unique = Array.from(new Set(files));
  unique.forEach(f => console.log(' ', f));
}

checkBoiInvestorCorner().catch(console.error);
