-- Migration: 20261117183000_create_metadata_audit_logs
-- Purpose: Dedicated immutable metadata audit trail with database-level append-only protection

-- 1. Create dedicated metadata_audit_logs table
CREATE TABLE IF NOT EXISTS "metadata_audit_logs" (
    "id" SERIAL NOT NULL,
    "staging_record_id" VARCHAR(50) NOT NULL,
    "scheme_code" VARCHAR(20) NOT NULL,
    "reviewer_id" VARCHAR(100) NOT NULL,
    "reviewer_role" VARCHAR(50) NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source_url" TEXT NOT NULL,
    "source_sha256" VARCHAR(64) NOT NULL,
    "publication_date" DATE,
    "effective_date" DATE,
    "old_values" JSONB NOT NULL,
    "new_values" JSONB NOT NULL,
    "promotion_result" VARCHAR(50) NOT NULL,
    "tx_ref" VARCHAR(100),
    "mutual_fund_id" INTEGER,

    CONSTRAINT "metadata_audit_logs_pkey" PRIMARY KEY ("id")
);

-- 2. Create performance indexes
CREATE INDEX IF NOT EXISTS "metadata_audit_logs_scheme_code_idx" ON "metadata_audit_logs"("scheme_code");
CREATE INDEX IF NOT EXISTS "metadata_audit_logs_staging_record_id_idx" ON "metadata_audit_logs"("staging_record_id");
CREATE INDEX IF NOT EXISTS "metadata_audit_logs_reviewer_id_idx" ON "metadata_audit_logs"("reviewer_id");
CREATE INDEX IF NOT EXISTS "metadata_audit_logs_timestamp_idx" ON "metadata_audit_logs"("timestamp");
CREATE INDEX IF NOT EXISTS "metadata_audit_logs_action_idx" ON "metadata_audit_logs"("action");

-- 3. Add foreign key relation with safe SetNull on fund deletion
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'metadata_audit_logs_mutual_fund_id_fkey'
    ) THEN
        ALTER TABLE "metadata_audit_logs"
        ADD CONSTRAINT "metadata_audit_logs_mutual_fund_id_fkey"
        FOREIGN KEY ("mutual_fund_id") REFERENCES "mutual_funds"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- 4. Create trigger function enforcing strict immutability (rejection of UPDATE and DELETE)
CREATE OR REPLACE FUNCTION prevent_metadata_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'DATABASE LEVEL IMMUTABILITY VIOLATION: UPDATE and DELETE operations are strictly prohibited on metadata_audit_logs. Audit trail is permanent and append-only.';
END;
$$ LANGUAGE plpgsql;

-- 5. Drop triggers if they exist, then recreate to ensure fresh attachment
DROP TRIGGER IF EXISTS trg_protect_metadata_audit_logs_update ON "metadata_audit_logs";
CREATE TRIGGER trg_protect_metadata_audit_logs_update
BEFORE UPDATE ON "metadata_audit_logs"
FOR EACH ROW EXECUTE FUNCTION prevent_metadata_audit_log_mutation();

DROP TRIGGER IF EXISTS trg_protect_metadata_audit_logs_delete ON "metadata_audit_logs";
CREATE TRIGGER trg_protect_metadata_audit_logs_delete
BEFORE DELETE ON "metadata_audit_logs"
FOR EACH ROW EXECUTE FUNCTION prevent_metadata_audit_log_mutation();

-- 6. Configure permissions: Revoke mutation privileges from PUBLIC
REVOKE UPDATE, DELETE, TRUNCATE ON "metadata_audit_logs" FROM PUBLIC;
GRANT SELECT, INSERT ON "metadata_audit_logs" TO PUBLIC;

-- 8. Create and configure dedicated application role (mf_app_user) for testing and least privilege
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mf_app_user') THEN
        CREATE ROLE mf_app_user WITH LOGIN PASSWORD 'mf_app_password_2026';
    END IF;
END $$;

GRANT CONNECT ON DATABASE mf_tracker TO mf_app_user;
GRANT USAGE ON SCHEMA public TO mf_app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO mf_app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO mf_app_user;

-- Explicitly revoke mutation privileges from application role on audit table
REVOKE UPDATE, DELETE, TRUNCATE ON "metadata_audit_logs" FROM mf_app_user;
GRANT SELECT, INSERT ON "metadata_audit_logs" TO mf_app_user;
