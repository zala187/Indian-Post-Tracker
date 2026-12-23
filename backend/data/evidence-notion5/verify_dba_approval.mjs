import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const EXPECTED = {
  database: "mf_tracker",
  host: "localhost",
  port: 5435,
  role: "postgres",
  migration: "20261206120000_reconcile_audit_fk_status_not_null_and_grants",
  sha256: "5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e",
};

const PLACEHOLDER_RE = /^(placeholder|tbd|todo|none|null|n\/a|unknown|test|dummy|fake|sample|example|dev|developer|admin)$/i;

export function buildCanonicalPayload(rec) {
  return [
    String(rec.approvalRef ?? "").trim(),
    String(rec.approvedByDba ?? "").trim(),
    String(rec.migrationName ?? "").trim(),
    String(rec.migrationSha256 ?? "").trim().toLowerCase(),
    String(rec.targetDatabase ?? "").trim(),
    String(rec.expiresAt ?? "").trim(),
  ].join("|");
}

export function verifyDbaApprovalObject(
  record,
  {
    expectedMigration = EXPECTED.migration,
    expectedSha256 = EXPECTED.sha256,
    expectedDb = EXPECTED.database,
    hmacKey = process.env.DBA_APPROVAL_HMAC_KEY,
    nowMs = Date.now(),
  } = {}
) {
  if (!hmacKey || String(hmacKey).trim().length < 16) {
    return { valid: false, reason: "DBA_APPROVAL_HMAC_KEY_NOT_CONFIGURED" };
  }
  if (!record || typeof record !== "object") {
    return { valid: false, reason: "INVALID_APPROVAL_OBJECT" };
  }

  const approvalRef = String(record.approvalRef ?? "").trim();
  const approvedByDba = String(record.approvedByDba ?? "").trim();
  const migrationName = String(record.migrationName ?? "").trim();
  const migrationSha256 = String(record.migrationSha256 ?? "").trim().toLowerCase();
  const targetDatabase = String(record.targetDatabase ?? "").trim();
  const expiresAt = String(record.expiresAt ?? "").trim();
  const signature = String(record.signature ?? "").trim().toLowerCase();

  if (!approvalRef || PLACEHOLDER_RE.test(approvalRef)) {
    return { valid: false, reason: "INVALID_APPROVAL_REF" };
  }
  if (!approvedByDba || PLACEHOLDER_RE.test(approvedByDba)) {
    return { valid: false, reason: "INVALID_APPROVED_BY_DBA" };
  }
  if (!/^[0-9a-f]{64}$/.test(signature)) {
    return { valid: false, reason: "INVALID_SIGNATURE_FORMAT" };
  }

  const canonical = buildCanonicalPayload({
    approvalRef,
    approvedByDba,
    migrationName,
    migrationSha256,
    targetDatabase,
    expiresAt,
  });

  const expectedSig = crypto
    .createHmac("sha256", hmacKey)
    .update(canonical)
    .digest("hex");

  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: "INVALID_SIGNATURE" };
  }

  const expiresMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresMs)) {
    return { valid: false, reason: "INVALID_EXPIRY_TIMESTAMP" };
  }
  if (nowMs > expiresMs) {
    return { valid: false, reason: "APPROVAL_EXPIRED" };
  }

  if (migrationName !== expectedMigration) {
    return { valid: false, reason: "MIGRATION_NAME_MISMATCH" };
  }
  if (migrationSha256 !== String(expectedSha256).toLowerCase()) {
    return { valid: false, reason: "MIGRATION_SHA256_MISMATCH" };
  }
  if (targetDatabase !== expectedDb) {
    return { valid: false, reason: "TARGET_DATABASE_MISMATCH" };
  }

  return {
    valid: true,
    approvalRef,
    approvedByDba,
    migrationName,
    migrationSha256,
    targetDatabase,
    expiresAt,
  };
}

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const isCli =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCli) {
  const filePath = getArg("--file");
  const expectedMigration = getArg("--expected-migration") || EXPECTED.migration;
  const expectedSha256 = (getArg("--expected-sha256") || EXPECTED.sha256).toLowerCase();
  const expectedDb = getArg("--expected-db") || EXPECTED.database;

  if (!filePath || !fs.existsSync(filePath)) {
    console.error("FAIL: Approval JSON file missing.");
    process.exit(2);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    console.error(`FAIL: Approval JSON is malformed (${err.message}).`);
    process.exit(2);
  }

  const result = verifyDbaApprovalObject(parsed, {
    expectedMigration,
    expectedSha256,
    expectedDb,
  });

  if (!result.valid) {
    console.error(`FAIL: ${result.reason}`);
    process.exit(result.reason === "DBA_APPROVAL_HMAC_KEY_NOT_CONFIGURED" ? 2 : 1);
  }

  console.log(
    `VALID: approvalRef=${result.approvalRef} approvedByDba=${result.approvedByDba} db=${result.targetDatabase} expiresAt=${result.expiresAt}`
  );
}
