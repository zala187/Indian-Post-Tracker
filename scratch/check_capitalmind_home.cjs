async function checkCapitalmindHome() {
  const url = 'https://capitalmindmf.com/';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,*/*'
    }
  });
  console.log('Status:', res.status);
  const text = await res.text();
  console.log('Length:', text.length);
  const matches = text.match(/href="([^"]*)"/gi) || [];
  const pdfs = matches.filter(m => m.includes('.pdf') || m.toLowerCase().includes('sid') || m.toLowerCase().includes('document') || m.toLowerCase().includes('download'));
  console.log('Relevant links found:', pdfs.slice(0, 10));
}

checkCapitalmindHome().catch(console.error);
