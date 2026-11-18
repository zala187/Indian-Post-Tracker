const fs = require('fs');
const path = require('path');

const backupPath = path.resolve(__dirname, '../backend/data/backups/batch1_pre_import_backup_20261118_095500.sql');
const content = fs.readFileSync(backupPath, 'utf8');

const expectedTables = ['_prisma_migrations', 'amcs', 'batch_sync_logs', 'fund_holdings', 'metadata_audit_logs', 'mutual_funds', 'securities'];
const expectedSequences = ['amcs_id_seq', 'batch_sync_logs_id_seq', 'fund_holdings_id_seq', 'metadata_audit_logs_id_seq', 'mutual_funds_id_seq', 'securities_id_seq'];
const expectedEnums = ['AssetType'];
const expectedTriggers = ['trg_protect_metadata_audit_logs_delete', 'trg_protect_metadata_audit_logs_update'];

console.log('--- TABLE DDL CHECKS ---');
for (const t of expectedTables) {
  const hasCreate = content.includes(`CREATE TABLE public.${t}`) || content.includes(`CREATE TABLE public."${t}"`) || content.includes(`CREATE TABLE ${t}`);
  const hasCopy = content.includes(`COPY public.${t}`) || content.includes(`COPY public."${t}"`);
  console.log(`Table ${t}: CREATE=${hasCreate}, COPY=${hasCopy}`);
}

console.log('--- SEQUENCE DDL CHECKS ---');
for (const s of expectedSequences) {
  const hasSeq = content.includes(`CREATE SEQUENCE public.${s}`) || content.includes(s);
  console.log(`Sequence ${s}: ${hasSeq}`);
}

console.log('--- ENUM DDL CHECKS ---');
for (const e of expectedEnums) {
  const hasEnum = content.includes(`CREATE TYPE public."${e}"`) || content.includes(`CREATE TYPE public.${e}`) || content.includes(e);
  console.log(`Enum ${e}: ${hasEnum}`);
}

console.log('--- TRIGGER DDL CHECKS ---');
for (const tr of expectedTriggers) {
  const hasTrig = content.includes(tr);
  console.log(`Trigger ${tr}: ${hasTrig}`);
}

const indexMatches = content.match(/CREATE (UNIQUE )?INDEX/g) || [];
console.log(`Total CREATE INDEX statements in dump: ${indexMatches.length}`);
