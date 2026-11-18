const fs = require('fs');
const path = require('path');
const AdmZip = (() => {
  try { return require('adm-zip'); } catch {}
  return null;
})();

async function inspectZip() {
  const zipPath = path.resolve(__dirname, 'icici_sep_2026.zip');
  console.log('Zip file path:', zipPath);
  
  // Use PowerShell to list entries if adm-zip is not installed
  const { execSync } = require('child_process');
  const cmd = `powershell -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem') | Out-Null; [System.IO.Compression.ZipFile]::OpenRead('${zipPath}').Entries | Select-Object -Property FullName, Length | Where-Object { $_.FullName -match 'Balanced' -or $_.FullName -match 'BAF' -or $_.FullName -match '120377' } | Format-Table -AutoSize"`;
  
  const output = execSync(cmd, { encoding: 'utf8' });
  console.log('Matching zip entries:');
  console.log(output);

  // Also print total count of entries and top 15 entries
  const cmdSummary = `powershell -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem') | Out-Null; $entries = [System.IO.Compression.ZipFile]::OpenRead('${zipPath}').Entries; Write-Output ('Total entries: ' + $entries.Count); $entries | Select-Object -First 15 -Property FullName, Length | Format-Table -AutoSize"`;
  const summaryOut = execSync(cmdSummary, { encoding: 'utf8' });
  console.log('\nZip summary:');
  console.log(summaryOut);
}

inspectZip().catch(console.error);
