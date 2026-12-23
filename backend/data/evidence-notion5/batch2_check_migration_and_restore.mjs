import 'dotenv/config';
import { createRequire } from 'module';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const { PrismaClient } = require(path.resolve('backend/node_modules/@prisma/client'));

const prod = new PrismaClient({ datasources: { db: { url: process.env.PROD_READONLY_DATABASE_URL } } });
const iso = new PrismaClient({ datasources: { db: { url: process.env.ISOLATED_DATABASE_URL } } });

async function main() {
  // 1. Task 4: Check migration 20261206120000 state in Prod (read-only) and Iso
  const prodMigs = await prod.$queryRawUnsafe(`
    SELECT migration_name, finished_at, applied_steps_count
    FROM _prisma_migrations ORDER BY started_at ASC
  `);
  const isoMigs = await iso.$queryRawUnsafe(`
    SELECT migration_name, finished_at, applied_steps_count
    FROM _prisma_migrations ORDER BY started_at ASC
  `);
  const isoCols = await iso.$queryRawUnsafe(`
    SELECT table_name, column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND ((table_name = 'mutual_funds' AND column_name IN ('amfi_status', 'portfolio_status'))
           OR (table_name = 'metadata_audit_logs' AND column_name = 'timestamp'))
    ORDER BY table_name, column_name
  `);
  const isoFk = await iso.$queryRawUnsafe(`
    SELECT conname, pg_get_constraintdef(oid) AS def
    FROM pg_constraint
    WHERE conname = 'metadata_audit_logs_mutual_fund_id_fkey'
  `);
  const isoGrants = await iso.$queryRawUnsafe(`
    SELECT grantee, privilege_type
    FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND table_name = 'metadata_audit_logs'
    ORDER BY grantee, privilege_type
  `);
  const isoRole = await iso.$queryRawUnsafe(`
    SELECT current_user, r.rolsuper, r.rolcreatedb, r.rolcreaterole
    FROM pg_roles r WHERE r.rolname = current_user
  `);

  // Check ISOLATED_OWNER_DATABASE_URL role safely (never printing password/URL!)
  let isoOwnerRole = null;
  if (process.env.ISOLATED_OWNER_DATABASE_URL) {
    const ownerClient = new PrismaClient({ datasources: { db: { url: process.env.ISOLATED_OWNER_DATABASE_URL } } });
    try {
      const [r] = await ownerClient.$queryRawUnsafe(`
        SELECT current_database() AS db, current_user AS usr, r.rolsuper, r.rolcreatedb, r.rolcreaterole
        FROM pg_roles r WHERE r.rolname = current_user
      `);
      isoOwnerRole = { ok: true, ...r };
    } catch (err) {
      isoOwnerRole = { ok: false, error: err.code || err.message.split('\n')[0] };
    } finally {
      await ownerClient.$disconnect();
    }
  }

  const migrationAppliedInIso = isoMigs.some((m) => m.migration_name.startsWith('20261206120000') && m.finished_at);
  const migrationAppliedInProd = prodMigs.some((m) => m.migration_name.startsWith('20261206120000') && m.finished_at);

  const migrationReport = {
    generatedAt: new Date().toISOString(),
    migrationName: '20261206120000_reconcile_audit_fk_status_not_null_and_grants',
    appliedInIsolated: migrationAppliedInIso,
    appliedInProduction: migrationAppliedInProd,
    prodMigrationCount: prodMigs.length,
    isoMigrationCount: isoMigs.length,
    isoVerifiedColumns: isoCols,
    isoVerifiedFk: isoFk,
    isoAuditLogGrants: isoGrants,
    isoRole: isoRole[0],
    isoOwnerConnectionCheck: isoOwnerRole,
    productionWritesExecuted: 0,
    blocker: migrationAppliedInProd ? null : 'Production deployment intentionally held pending explicit production-owner authorization and postgres credentials.',
  };

  fs.mkdirSync('backend/data/evidence-notion5', { recursive: true });
  fs.writeFileSync('backend/data/evidence-notion5/batch2_migration_validation.json', JSON.stringify(migrationReport, null, 2), 'utf8');
  console.log('TASK4_MIGRATION:', JSON.stringify({
    appliedInIsolated: migrationAppliedInIso,
    appliedInProduction: migrationAppliedInProd,
    isoVerifiedFk: isoFk,
    isoOwnerConnectionCheck: isoOwnerRole,
  }));

  // 2. Task 5: Check backup file existence & SHA-256
  const backupPath = 'D:\\MFTracker_Backups\\mf_tracker_PG18_2026-12-03.backup';
  let backupMeta = { path: backupPath, exists: fs.existsSync(backupPath) };
  if (backupMeta.exists) {
    const stat = fs.statSync(backupPath);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(backupPath)).digest('hex');
    backupMeta = { ...backupMeta, bytes: stat.size, lastModified: stat.mtime.toISOString(), sha256: sha };
  }
  console.log('BACKUP_META:', JSON.stringify(backupMeta));

  // 3. Task 6: Build complete REQ-20 19-record Compliance Officer reviewer package
  const staging = JSON.parse(fs.readFileSync('backend/data/staging/metadata_staging_records.json', 'utf8'));
  const reviewerBase = JSON.parse(fs.readFileSync('backend/data/evidence-notion5/req20_19_pending_reviewer_report.json', 'utf8'));
  const pendingMap = new Map(staging.filter((r) => r.reviewStatus === 'PENDING_APPROVAL').map((r) => [r.id, r]));

  const packageRecords = reviewerBase.records.map((item) => {
    const raw = pendingMap.get(item.id) || {};
    return {
      stagingId: item.id,
      schemeCode: item.schemeCode,
      schemeName: raw.schemeName || null,
      isin: raw.isin || null,
      amcCode: item.amcCode,
      evidenceType: item.evidenceType,
      sourceUrl: raw.sourceUrl || raw.documentUrl || null,
      sourceSha256: raw.sourceSha256 || raw.documentSha256 || null,
      effectiveDate: item.effectiveDate,
      retrievedAt: raw.retrievedAt || null,
      reviewStatus: 'PENDING_APPROVAL',
      classificationBucket: item.bucket,
      classificationReason: item.bucketReason,
      extractedFields: raw.extracted || {
        fundManager: raw.proposedFundManager ?? null,
        benchmark: raw.proposedBenchmark ?? null,
        exitLoad: raw.proposedExitLoad ?? null,
      },
      humanDecisionRequired: true,
    };
  });

  const complianceKeySet = Boolean(
    (process.env.COMPLIANCE_API_KEY && process.env.COMPLIANCE_API_KEY.trim()) ||
    (process.env.ADMIN_API_KEY && process.env.ADMIN_API_KEY.trim())
  );

  const req20Pkg = {
    generatedAt: new Date().toISOString(),
    totalPending: packageRecords.length,
    bucketCounts: reviewerBase.bucketCounts,
    allHaveProvenance: packageRecords.every((r) => Boolean(r.sourceSha256 && r.sourceUrl)),
    complianceApiKeyConfigured: complianceKeySet,
    authMode: complianceKeySet ? 'CONFIGURED' : 'FAIL_CLOSED_SERVER_AUTH_NOT_CONFIGURED',
    autoApprovalsPerformed: 0,
    records: packageRecords,
  };
  fs.writeFileSync('backend/data/evidence-notion5/batch2_req20_reviewer_package.json', JSON.stringify(req20Pkg, null, 2), 'utf8');
  console.log('TASK6_PKG:', JSON.stringify({
    totalPending: req20Pkg.totalPending,
    bucketCounts: req20Pkg.bucketCounts,
    allHaveProvenance: req20Pkg.allHaveProvenance,
    complianceApiKeyConfigured: req20Pkg.complianceApiKeyConfigured,
  }));
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prod.$disconnect(); await iso.$disconnect(); });
