async function probePages() {
  // 1. Canara Robeco
  try {
    const res = await fetch('https://www.canararobeco.com/documents/statutory-disclosures/scheme-dashboard/scheme-monthly-portfolio/', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    console.log('[Canara Robeco Dashboard] Status:', res.status);
    const html = await res.text();
    const links = Array.from(new Set(html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|pdf|csv)/gi) || []));
    console.log('Canara Robeco files:', links.length);
    links.slice(0, 10).forEach(l => console.log(' ', l));
  } catch (e) {
    console.log('Canara Robeco Error:', e.message);
  }

  // 2. Edelweiss
  try {
    const res = await fetch('https://www.edelweissmf.com/statutory/financials-portfolios', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    console.log('\n[Edelweiss Financials] Status:', res.status);
    const html = await res.text();
    const links = Array.from(new Set(html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|pdf|csv)/gi) || []));
    console.log('Edelweiss files:', links.length);
    links.slice(0, 10).forEach(l => console.log(' ', l));
  } catch (e) {
    console.log('Edelweiss Error:', e.message);
  }
}

probePages().catch(console.error);
