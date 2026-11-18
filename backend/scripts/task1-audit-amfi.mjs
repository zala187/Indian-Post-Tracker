import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const navFile = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
const text = fs.readFileSync(navFile, 'utf-8');
const lines = text.split('\n');

const codes = ['122639', '118668', '118989', '119598', '119018'];

for (const code of codes) {
  console.log(`\n============================================================`);
  console.log(`AMFI MASTER LINEAGE: Scheme Code ${code}`);
  const match = lines.find(l => l.startsWith(`${code};`));
  if (match) {
    console.log(`Raw Line: ${match.trim()}`);
    const tokens = match.trim().split(';');
    console.log(`  Code:        ${tokens[0]}`);
    console.log(`  ISIN Growth: ${tokens[1]}`);
    console.log(`  ISIN Reinv:  ${tokens[2]}`);
    console.log(`  Scheme Name: ${tokens[3]}`);
    console.log(`  NAV:         ${tokens[4]}`);
    console.log(`  Date:        ${tokens[5]}`);
  } else {
    console.log(`NOT FOUND in NAVAll.txt!`);
  }
}
