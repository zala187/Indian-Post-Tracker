async function checkAmcs() {
  const list = [
    { name: 'JM Financial', url: 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures' },
    { name: 'Canara Robeco Monthly', url: 'https://www.canararobeco.com/statutory-disclosures/scheme-monthly-portfolio' },
    { name: 'Edelweiss', url: 'https://www.edelweissmf.com/statutory/portfolio-disclosures' },
    { name: 'Mirae', url: 'https://www.miraeassetmf.co.in/downloads/portfolio-disclosure' },
    { name: 'Quant', url: 'https://quantmutual.com/statutory-disclosures' }
  ];

  for (const item of list) {
    try {
      const res = await fetch(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      console.log(`[${item.name}] Status: ${res.status}`);
      if (res.status === 200) {
        const text = await res.text();
        console.log(`  Length: ${text.length}`);
        const xls = text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || [];
        const rel = text.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv))["']/gi) || [];
        console.log(`  Excel files: ${xls.length} direct, ${rel.length} relative`);
        if (xls.length > 0) console.log('  Direct:', xls.slice(0, 3));
        if (rel.length > 0) console.log('  Relative:', rel.slice(0, 3));
      }
    } catch (e) {
      console.log(`[${item.name}] Error:`, e.message);
    }
  }
}

checkAmcs().catch(console.error);
