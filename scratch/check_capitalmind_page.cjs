async function checkCapitalmind() {
  const url = 'https://capitalmindmf.com/statutory-disclosures';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Referer': 'https://capitalmindmf.com/'
    }
  });
  console.log('Status:', res.status);
  const text = await res.text();
  console.log('Length:', text.length);
  const matches = text.match(/href="([^"]*\.pdf)"/gi);
  console.log('PDF links found:', matches ? matches.slice(0, 5) : 'None');
}

checkCapitalmind().catch(console.error);
