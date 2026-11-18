const fs = require('fs');

async function checkAmcPages() {
  const amcs = [
    { name: 'Nippon', url: 'https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document' },
    { name: 'HDFC', url: 'https://www.hdfcfund.com/investor-desk/statutory-disclosures/sid-kim' },
    { name: 'Motilal', url: 'https://www.motilaloswalmf.com/downloads/mutual-fund/sid-kim' },
    { name: 'SBI', url: 'https://www.sbimf.com/en-us/forms-and-downloads/sid-kim-and-addendum' }
  ];

  for (const a of amcs) {
    try {
      console.log(`Checking ${a.name} at ${a.url}...`);
      const res = await fetch(a.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });
      console.log(`${a.name} Status:`, res.status);
      const text = await res.text();
      console.log(`${a.name} HTML length:`, text.length);
      const pdfs = Array.from(new Set(text.match(/[^\s"'<>]+\.pdf/gi) || []));
      console.log(`${a.name} PDFs count:`, pdfs.length);
      if (pdfs.length > 0) {
        console.log(`${a.name} sample PDFs:`, pdfs.slice(0, 5));
      }
    } catch(e) {
      console.error(`${a.name} error:`, e.message);
    }
  }
}

checkAmcPages();
