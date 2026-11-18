async function searchNipponPortal() {
  const urls = [
    'https://mf.nipponindiaim.com/investor-service/downloads',
    'https://mf.nipponindiaim.com/downloads',
    'https://mf.nipponindiaim.com/funds-and-performance/factsheet'
  ];
  for (const u of urls) {
    const res = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    console.log(`${u} -> ${res.status}`);
  }
}
searchNipponPortal().catch(console.error);
