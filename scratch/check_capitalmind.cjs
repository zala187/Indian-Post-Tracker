async function checkCapitalmind() {
  const url = 'https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf';
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  console.log('Status:', res.status);
  console.log('Headers:', Object.fromEntries(res.headers.entries()));
  console.log('Body:', await res.text());
}
checkCapitalmind().catch(console.error);
