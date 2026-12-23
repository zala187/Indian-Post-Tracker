# Ready-to-Paste Notion Updates — Remaining 5 In-Progress Tasks

> **Notion Write Access:** Unavailable in this session (`list_plugin_accounts`: no Notion plugin/MCP). Zero Notion rows were automatically updated. Paste each block below into its matching existing Notion row (no duplicates created).
> **Production DB (`mf_tracker`):** Strictly untouched (`0` writes).

---

## 1. Complete REQ-20 Compliance Decisions — Final Status: **`In Progress`** *(human approval required)*
- **Purpose:** Enforce fail-closed compliance auth, validation, audit trail, and decision persistence for staged metadata.
- **Previously completed:** `rbac.js`, `COMPLIANCE_API_KEY` (`64` chars), explicit `HOLD` endpoint & persistence, dedicated `COMPLIANCE_HMAC_SECRET` key separation, fail-closed `validate_review_worksheet.mjs`, startup diagnostic (`server.js:43-56`).
- **Newly completed:** Verified `test_final_auth_integrity.mjs` (`5/5 PASS`, DBA HMAC approval binding/expiry/tamper guard).
- **Files & technologies:** Fastify, Node.js (`adminMetadata.js`, `rbac.js`, `metadataStagingService.js`, `offlineReviewImportService.js`, `validate_review_worksheet.mjs`).
- **Problems & fixes:** All prior technical defects resolved; `0` new defects found.
- **Test results & evidence:** `test_final_auth_integrity.mjs` **`5/5 PASS`** (`exit 0`); prior P6 `11/11`, P7 `7/7`, Offline `7/7`, RBAC `7/7`, Audit `9/9`.
- **Remaining dependencies:** Organization Administrator must provision real `COMPLIANCE_OFFICER_ID` & `COMPLIANCE_OFFICER_NAME` (plus `COMPLIANCE_HMAC_SECRET` if using offline packets); officer must adjudicate 19 pending records (`STG-152137-7` protected).

## 2. REQ-13: Resolve External Source Evidence Blockers — Final Status: **`In Progress`** *(external AMC dependencies)*
- **Purpose:** Resolve accessible AMC disclosure blockers while preserving quarantined/unavailable records honestly.
- **Previously completed:** `5/5` live official disclosures verified (`ppfas-mf`, `dsp-mf`, `helios-mf`, `shriram-mf`, `zerodha-case-mf`), `task3_external_acquisition_requests.json`, `task3_unresolved_isin_placeholders_quarantine.json`.
- **Newly completed:** Fixed **3 stale `HTTP 404` official disclosure URLs** in `backend/src/scraper/sourceRegistry.js`:
  - `shriram-mf` (`line 329`): `https://www.shriramamc.in/investor-statutory-disclosures`
  - `helios-mf` (`line 353`): `https://www.heliosmf.in/portfolio-disclosure/`
  - `zerodha-case-mf` (`line 377`): `https://www.zerodhacasefunds.com/resources/disclosures`
- **Files & technologies:** Node.js, Axios, Cheerio (`sourceRegistry.js`, `genericDisclosureDownloader.js`).
- **Problems & fixes:** Replaced 3 dead `404` URLs with live `HTTP 200` official pages verified earlier in this session.
- **Test results & evidence:** `node --check sourceRegistry.js` + URL resolution check (`exit 0`); prior live Excel downloads verified (`#16793`, `#16798`, `#16803`, `#16804`, `#16805`).
- **Remaining dependencies:** `17` zero-verified AMCs (PDF-only / NFO / SPA / WAF / 404), `8` `quant-mf` quarantined schemes, `22` `groww-mf` `INE12F80PREF` sheets (source file absent on branch), `48` NFOs (`37` attributed, `11` unknown), manual browser downloads for `kotak-mf`, `whiteoak-capital-mf`, `navi-mf`.

## 3. Complete REQ-20 Human Compliance Decisions — Final Status: **`In Progress`** *(human approval required)*
- **Purpose:** Prepare the 19-row human-review workflow, placeholder rejection, and read-only final audit.
- **Previously completed:** Untouched 19-row worksheet (`SHA-256: 3f5577fd62868863f1ff45cb8a9effd7b59fd10a2e61428bb5051847fb7ff487`), `set_compliance_officer.ps1`, `audit_task6_19_decisions.mjs` (`9/9 PASS` on synthetic fixture), officer execution playbook.
- **Newly completed:** Confirmed no additional technical defects remain; all 19 records remain `PENDING_APPROVAL` (`18` clean + `1` `HOLD_SOURCE_CONFLICT` [`STG-152137-7`]).
- **Files & technologies:** PowerShell, Node.js (`set_compliance_officer.ps1`, `validate_review_worksheet.mjs`, `audit_task6_19_decisions.mjs`, `task6_human_review_worksheet.csv`).
- **Problems & fixes:** Prior path/placeholder defects already fixed; zero auto-approvals performed.
- **Test results & evidence:** Prior `test_audit_task6_19_decisions.mjs` `9/9 PASS`; live staging untouched (`19/19 PENDING_APPROVAL`).
- **Remaining dependencies:** Real officer configuration by Organization Administrator and genuine decisions by designated Compliance Officer.

## 4. REQ-20 — Compliance Decisions and Promotion Gate — Final Status: **`In Progress`** *(human approvals & DBA auth required)*
- **Purpose:** Enforce all 7 statutory safety gates, RBAC, HMAC, expiry, replay protection, and isolated-DB guards before promotion.
- **Previously completed:** `metadataPromotionService.js`, `test_req20_promotion_gate_hardening.mjs` (`7/7 PASS`), `test_task6_offline_review.mjs` (`7/7 PASS`), `test_task6_rbac_officer_identity.mjs` (`7/7 PASS`).
- **Newly completed:** Verified `test_final_auth_integrity.mjs` (`5/5 PASS`) confirming DBA migration/DB/SHA-256 HMAC binding, expiry, and tamper rejection.
- **Files & technologies:** Fastify, Prisma, Node crypto (`metadataPromotionService.js`, `rbac.js`, `offlineReviewImportService.js`, `test_final_auth_integrity.mjs`).
- **Problems & fixes:** Zero remaining technical defects; promotion remains strictly fail-closed.
- **Test results & evidence:** `test_final_auth_integrity.mjs` **`5/5 PASS`** (`exit 0`); `0` promotions executed.
- **Remaining dependencies:** Genuine human compliance decisions and authorized DBA approval before any production action.

## 5. Portfolio Disclosure Coverage and Source Exceptions — Final Status: **`In Progress`** *(external AMC coverage)*
- **Purpose:** Maintain reconciled isolated coverage across `14,430` schemes / `56` AMCs without losing valid historical snapshots.
- **Previously completed:** `5,977` verified schemes, `441,437` holdings, `6,944` securities, `7,692` snapshots (`0` outside `95–105%`), `57/57` `VERIFIED_SOURCES` up-to-date, `INEA102873IR` & `INE12F80PREF` quarantined (`0` active holdings).
- **Newly completed:** Updated 3 stale `404` disclosure URLs in `sourceRegistry.js` (`shriram-mf`, `helios-mf`, `zerodha-case-mf`) to live verified `HTTP 200` official pages.
- **Files & technologies:** PostgreSQL `18.6`, Prisma (`sourceRegistry.js`, `task3_unresolved_isin_placeholders_quarantine.json`, `task3_external_acquisition_requests.json`).
- **Problems & fixes:** Registry aligned with verified live URLs; zero verified records downgraded; historical snapshots preserved.
- **Test results & evidence:** `sourceRegistry.js` syntax & URL check (`exit 0`); `0` production writes.
- **Remaining dependencies:** `17` externally blocked zero-verified AMCs (PDF-only / NFO / SPA / WAF / 404).
