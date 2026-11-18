const fs = require('fs');

async function probeAmc(name, url, keywords = []) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    if (res.status !== 200) return { name, status: res.status, files: [] };
    const html = await res.text();
    
    // Find all links to xlsx, xls, csv, zip
    const links = new Set();
    const matches = html.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip)/gi) || [];
    matches.forEach(m => links.add(m));

    const relativeMatches = html.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv|zip))["']/gi) || [];
    relativeMatches.forEach(m => {
      const clean = m.replace(/["']/g, '');
      const base = new URL(url).origin;
      links.add(base + clean);
    });

    const fileList = Array.from(links);
    return { name, status: res.status, htmlLen: html.length, files: fileList };
  } catch (err) {
    return { name, status: 'ERROR', error: err.message, files: [] };
  }
}

async function main() {
  const amcList = [
    { name: 'DSP', url: 'https://www.dspim.com/mandatory-disclosures/portfolio-disclosures' },
    { name: 'UTI', url: 'https://www.utimf.com/statutory-disclosures/portfolio-disclosures' },
    { name: 'Kotak', url: 'https://www.kotakmf.com/statutory-disclosures/portfolio-disclosures' },
    { name: 'Bandhan', url: 'https://bandhanmutual.com/statutory-disclosures/monthly-portfolio' },
    { name: 'Aditya Birla', url: 'https://mutualfund.adityabirlacapital.com/forms-and-downloads/portfolio-disclosures' },
    { name: 'Axis', url: 'https://www.axismf.com/statutory-disclosures' },
    { name: 'Edelweiss', url: 'https://www.edelweissmf.com/statutory/portfolio-disclosures' },
    { name: 'Mirae', url: 'https://www.miraeassetmf.co.in/downloads/portfolio-disclosure' },
    { name: 'Canara Robeco', url: 'https://www.canararobeco.com/statutory-disclosures/portfolio-disclosures' },
    { name: 'Quant', url: 'https://quantmutual.com/statutory-disclosures' },
    { name: 'Invesco', url: 'https://www.invescomutualfund.com/literature-and-form?tab=Portfolio' },
    { name: 'Sundaram', url: 'https://www.sundarammutual.com/downloads/portfolio' },
    { name: 'LIC', url: 'https://www.licmf.com/statutory-disclosure/portfolio' },
    { name: 'PGIM India', url: 'https://www.pgimindiamf.com/statutory-disclosure/monthly-portfolio' },
    { name: 'JM Financial', url: 'https://www.jmfinancialmf.com/downloads/portfolio-disclosures' },
    { name: 'Bank of India', url: 'https://www.boimf.in/downloads/portfolio-disclosures' },
    { name: 'ITI', url: 'https://www.itiamc.com/downloads/portfolio-disclosures' },
    { name: 'Bajaj Finserv', url: 'https://www.bajajamc.com/downloads/portfolio-disclosures' },
    { name: 'Trust', url: 'https://www.trustmf.com/downloads/portfolio-disclosures' },
    { name: 'Mahindra Manulife', url: 'https://www.mahindramanulife.com/downloads/portfolio-disclosures' },
    { name: 'Zerodha', url: 'https://www.zerodhafundhouse.com/statutory-disclosures' },
    { name: 'Helios', url: 'https://www.helioscapital.in/statutory-disclosures' },
    { name: 'Samco', url: 'https://www.samcomf.com/statutory-disclosures' },
    { name: 'NJ', url: 'https://www.njmutualfund.com/downloads/portfolio-disclosures' },
    { name: 'Old Bridge', url: 'https://oldbridgecapital.com/disclosures' }
  ];

  console.log('Probing ' + amcList.length + ' AMCs for direct portfolio disclosure file links...');
  for (const item of amcList) {
    const res = await probeAmc(item.name, item.url);
    console.log(`[${res.name}] Status: ${res.status} | Files found: ${res.files.length}`);
    if (res.files.length > 0) {
      console.log('  Files:', res.files.slice(0, 5));
    }
  }
}

main().catch(console.error);
