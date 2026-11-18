const fs = require('fs');
const xlsx = require('xlsx');

async function testQuantumDownload() {
  const url = 'https://www.quantumamc.com/FileCDN/FactSheet/a13c1363-c957-44ab-9fe2-1bd1a81c5806.xlsx';
  console.log('Downloading Quantum portfolio:', url);
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const buf = await res.arrayBuffer();
  fs.writeFileSync('scratch/quantum_test.xlsx', Buffer.from(buf));
  console.log('Downloaded size:', buf.byteLength);

  const wb = xlsx.readFile('scratch/quantum_test.xlsx');
  console.log('Sheets in Quantum file:', wb.SheetNames);
  const s0 = wb.Sheets[wb.SheetNames[0]];
  for (let r = 0; r < 12; r++) {
    let row = [];
    for (let c = 0; c < 8; c++) {
      const addr = xlsx.utils.encode_cell({r, c});
      if (s0[addr]) row.push(s0[addr].v);
    }
    if (row.length) console.log(`Row ${r+1}:`, row);
  }
}

testQuantumDownload().catch(console.error);
