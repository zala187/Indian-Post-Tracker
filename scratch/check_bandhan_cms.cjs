async function checkBandhan() {
  const r = await fetch('https://cmsnew.bandhanmutual.com/category/portfolio/monthly-portfolio/', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  console.log('Status:', r.status, 'URL:', r.url);
  const text = await r.text();
  console.log('Length:', text.length);
  const files = text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx?|csv|pdf)/gi) || [];
  console.log('Files count:', files.length);
  const xlsxFiles = files.filter(f => /\.(?:xlsx?|csv)/i.test(f));
  console.log('XLSX/CSV count:', xlsxFiles.length);
  console.log('Samples:', (xlsxFiles.length ? xlsxFiles : files).slice(0, 20));
}

checkBandhan();
