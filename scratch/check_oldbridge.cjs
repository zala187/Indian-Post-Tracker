async function checkOldBridge() {
  try {
    const r = await fetch('https://oldbridgemf.com/downloads/factsheet', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    console.log('Old Bridge factsheet HTTP:', r.status);
    const html = await r.text();
    const files = html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || [];
    const rel = html.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv))["']/gi) || [];
    console.log('Old Bridge files:', files.length, rel.length);
    console.log('Samples:', [...files, ...rel].slice(0, 10));
  } catch (e) {
    console.log('Old Bridge err:', e.message);
  }

  try {
    const r2 = await fetch('https://oldbridgemf.com/statutory-disclosures', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    console.log('\nOld Bridge statutory HTTP:', r2.status);
    const html2 = await r2.text();
    const files2 = html2.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || [];
    const rel2 = html2.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv))["']/gi) || [];
    console.log('Old Bridge stat files:', files2.length, rel2.length);
    console.log('Samples:', [...files2, ...rel2].slice(0, 10));
  } catch (e) {
    console.log('Old Bridge stat err:', e.message);
  }
}

checkOldBridge().catch(console.error);
