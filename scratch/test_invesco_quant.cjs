async function testInvescoAndQuant() {
  try {
    const invRes = await fetch('https://www.invescomutualfund.com/literature-forms/monthly-holdings', { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const invHtml = await invRes.text();
    console.log('Invesco Monthly Holdings Len:', invHtml.length);
    const invFiles = invHtml.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip)/gi) || [];
    const invRel = invHtml.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip))["']/gi) || [];
    console.log('Invesco files:', invFiles.length, invRel.length);
    if (invFiles.length || invRel.length) {
      console.log('Invesco samples:', [...invFiles, ...invRel].slice(0, 5));
    }
  } catch (e) {
    console.log('Invesco err:', e.message);
  }

  try {
    const qRes = await fetch('https://quantmutual.com/downloads/Notice-of-Monthly-Fortnightly-Portfolio', { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const qHtml = await qRes.text();
    console.log('\nQuant Notice Len:', qHtml.length);
    const qFiles = qHtml.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip)/gi) || [];
    const qRel = qHtml.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip))["']/gi) || [];
    console.log('Quant files:', qFiles.length, qRel.length);
    if (qFiles.length || qRel.length) {
      console.log('Quant samples:', [...qFiles, ...qRel].slice(0, 5));
    }
  } catch (e) {
    console.log('Quant err:', e.message);
  }
}

testInvescoAndQuant().catch(console.error);
