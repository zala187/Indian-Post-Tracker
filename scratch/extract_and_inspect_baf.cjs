const path = require('path');
const { execSync } = require('child_process');
const xlsx = require('../backend/node_modules/xlsx');

async function extractAndInspect() {
  const zipPath = path.resolve(__dirname, 'icici_sep_2026.zip');
  const targetEntry = 'ICICI Prudential Balanced Advantage Fund.xlsx';
  const outDir = path.resolve(__dirname, 'extracted_icici');

  console.log('Extracting', targetEntry, 'to', outDir);

  const extractCmd = `powershell -Command "
    [System.Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem') | Out-Null;
    $zip = [System.IO.Compression.ZipFile]::OpenRead('${zipPath}');
    $entry = $zip.Entries | Where-Object { $_.FullName -eq '${targetEntry}' };
    if (-not (Test-Path '${outDir}')) { New-Item -ItemType Directory -Path '${outDir}' | Out-Null }
    $dest = Join-Path '${outDir}' '${targetEntry}';
    [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $dest, $true);
    Write-Output ('Extracted to: ' + $dest);
  "`;

  const out = execSync(extractCmd, { encoding: 'utf8' });
  console.log(out);

  const destFile = path.join(outDir, targetEntry);
  const wb = xlsx.readFile(destFile);

  console.log('Workbook Sheet Names:', wb.SheetNames);

  for (const sName of wb.SheetNames) {
    const ws = wb.Sheets[sName];
    const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
    console.log(`\n======================================================`);
    console.log(`Sheet: "${sName}" — Total Rows: ${rows.length}`);
    console.log(`======================================================`);
    console.log('First 15 rows:');
    rows.slice(0, 15).forEach((r, idx) => console.log(`Row ${idx}:`, r));

    console.log('\nLast 15 rows:');
    rows.slice(-15).forEach((r, idx) => console.log(`Row ${rows.length - 15 + idx}:`, r));
  }
}

extractAndInspect().catch(console.error);
