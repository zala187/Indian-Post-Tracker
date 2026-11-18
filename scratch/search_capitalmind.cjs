async function searchCapitalmind() {
  const url = 'https://capitalmindmf.com/';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,*/*'
    }
  });
  const text = await res.text();
  const regex = /href="([^"]*(?:flexi|sid|document|download|kim)[^"]*)"/gi;
  let m;
  while ((m = regex.exec(text)) !== null) {
    console.log('Match:', m[1]);
  }
}

searchCapitalmind().catch(console.error);
