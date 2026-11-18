async function checkQuantumPortfolio() {
  const r = await fetch('https://www.quantumamc.com/portfolio/combined/-1/1/0/0', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  console.log('Quantum combined portfolio HTTP:', r.status);
  const html = await r.text();
  console.log('HTML len:', html.length);
  const files = html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip|pdf)/gi) || [];
  const rel = html.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip|pdf))["']/gi) || [];
  console.log('Files count:', files.length, rel.length);
  console.log('Samples:', [...files, ...rel].slice(0, 15));
}

checkQuantumPortfolio().catch(console.error);
