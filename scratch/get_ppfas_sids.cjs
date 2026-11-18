const fs = require('fs');

async function getPpfasSids() {
  const url = 'https://amc.ppfas.com/downloads/kim-sid-and-sai/';
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    const html = await res.text();
    const pdfs = Array.from(new Set(html.match(/[^\s"'<>]+\.pdf/gi) || []));
    console.log('Total PDFs found (relative + absolute):', pdfs.length);
    for (const p of pdfs.slice(0, 20)) {
      console.log(' -', p);
    }
  } catch (e) {
    console.error(e.message);
  }
}
getPpfasSids();
