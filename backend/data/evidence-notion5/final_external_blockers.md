# Final External Blockers

1. **Compliance Officer Provisioning & Human Decisions (Tasks 1 & 6):**
   - Administrator must provision `COMPLIANCE_API_KEY`, `COMPLIANCE_OFFICER_ID`, and `COMPLIANCE_OFFICER_NAME` in untracked `backend/.env` or secret manager (`REQ20_COMPLIANCE_API_KEY_PROVISIONING.md`).
   - Authorized `COMPLIANCE_OFFICER` must adjudicate the `18` approve-ready records, `STG-152137-7` (`HOLD_SOURCE_CONFLICT`), and the reconciled `555`-record Nippon expansion batch.
2. **External AMC Statutory Disclosures (Task 3):**
   - `15` inaccessible AMC portals (`NETWORK_ERROR`, `HTTP_404`, `WAF_OR_BOT_CHALLENGE`, `SPA_OR_DYNAMIC_NO_STATIC_XLSX_LINKS`), `48` unpublished NFOs, `8` Quant quarantined workbooks, `22` Groww `INE12F80PREF` sheets, and `ICICI 120377` missing Sep-2026 workbook.
3. **Production DBA Authorization (Task 4):**
   - Executing migration `20261206120000_reconcile_audit_fk_status_not_null_and_grants` (or promoting verified isolated schemes) on production `mf_tracker` requires explicit DBA authorization and `postgres` table-owner credentials.
