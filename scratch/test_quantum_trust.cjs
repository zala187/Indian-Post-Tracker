async function testQuantumAndTrust() {
  // Quantum
  try {
    const qUrl = 'https://www.quantumamc.com';
    const r = await fetch(qUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    console.log('Quantum main HTTP:', r.status, 'Final URL:', r.url);
    const html = await r.text();
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || [])).map(h => h.slice(6, -1));
    const statLinks = links.filter(l => l.toLowerCase().includes('statutory') || l.toLowerCase().includes('disclosure') || l.toLowerCase().includes('portfolio'));
    console.log('Quantum disclosure links:', statLinks);
  } catch (e) {
    console.log('Quantum err:', e.message);
  }

  // Trust
  try {
    const tUrl = 'https://www.trustmf.com';
    const r = await fetch(tUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    console.log('\nTrust main HTTP:', r.status, 'Final URL:', r.url);
    const html = await r.text();
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || [])).map(h => h.slice(6, -1));
    const statLinks = links.filter(l => l.toLowerCase().includes('statutory') || l.toLowerCase().includes('disclosure') || l.toLowerCase().includes('portfolio') || l.toLowerCase().includes('download'));
    console.log('Trust disclosure links:', statLinks);
  } catch (e) {
    console.log('Trust err:', e.message);
  }
}

testQuantumAndTrust().catch(console.error);
