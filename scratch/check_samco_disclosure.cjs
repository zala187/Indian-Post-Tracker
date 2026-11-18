async function checkSamcoDisclosure() {
  const r = await fetch('https://www.samcomf.com/StatutoryDisclosure', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  console.log('Samco Statutory HTTP:', r.status);
  const html = await r.text();
  console.log('Samco HTML len:', html.length);
  const files = html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip)/gi) || [];
  const rel = html.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip))["']/gi) || [];
  console.log('Samco Excel files:', files.length, rel.length);
  console.log('Samples:');
  [...files, ...rel].slice(0, 15).forEach(f => console.log(' ', f));
}

checkSamcoDisclosure().catch(console.error);
