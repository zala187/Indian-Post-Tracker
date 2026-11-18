async function checkFlexicap() {
  const url = 'https://capitalmindmf.com/flexicap-fund.html';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,*/*'
    }
  });
  console.log('Status:', res.status);
  const text = await res.text();
  const regex = /href="([^"]*(?:\.pdf|sid|kim)[^"]*)"/gi;
  let m;
  while ((m = regex.exec(text)) !== null) {
    console.log('Match:', m[1]);
  }
}

checkFlexicap().catch(console.error);
