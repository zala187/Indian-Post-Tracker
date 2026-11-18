async function inspectJs() {
  const r = await fetch('https://cmsnew.bandhanmutual.com/wp-content/plugins/custom-excel-download/js/custom-excel-download.js?ver=1.0');
  const text = await r.text();
  console.log(text);
}
inspectJs();
