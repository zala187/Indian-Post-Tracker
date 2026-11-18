async function checkSamcoAndWhiteoak() {
  try {
    const sRes = await fetch('https://www.samcomf.com', { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    console.log('Samco HTTP:', sRes.status, 'URL:', sRes.url);
    const html = await sRes.text();
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || [])).map(h => h.slice(6, -1));
    const statLinks = links.filter(l => l.toLowerCase().includes('statutory') || l.toLowerCase().includes('disclosure') || l.toLowerCase().includes('portfolio'));
    console.log('Samco disclosure links:', statLinks);
  } catch (e) {
    console.log('Samco err:', e.message);
  }

  try {
    const wRes = await fetch('https://whiteoakcapitalmf.com', { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    console.log('\nWhiteOak HTTP:', wRes.status, 'URL:', wRes.url);
    const html = await wRes.text();
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || [])).map(h => h.slice(6, -1));
    const statLinks = links.filter(l => l.toLowerCase().includes('statutory') || l.toLowerCase().includes('disclosure') || l.toLowerCase().includes('portfolio'));
    console.log('WhiteOak disclosure links:', statLinks);
  } catch (e) {
    console.log('WhiteOak err:', e.message);
  }
}

checkSamcoAndWhiteoak().catch(console.error);
