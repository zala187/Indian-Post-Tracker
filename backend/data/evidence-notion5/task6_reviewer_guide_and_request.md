# Task 6 — Compliance Officer Reviewer Guide & Ready-to-Send Request

**Date:** `2026-12-20`  
**Current Status:** Technical Readiness **`YES`** | Human Decisions **`NO`** (`0` auto-approvals)  
**Worksheet:** [`task6_human_review_worksheet.csv`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/task6_human_review_worksheet.csv) (`19` blank rows, verified 100% parity with `batch2_req20_reviewer_package.json`)  
**Handoff Table:** [`task6_compliance_officer_decision_handoff.md`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/task6_compliance_officer_decision_handoff.md)

---

## 1. Ready-to-Send Review Request Email

**Subject:** Compliance Review Request: `19` Pending Statutory SID Metadata Records (`18` Approve-Ready + `1` Conflict Hold)

> Please review the `19` staged metadata records in `task6_human_review_worksheet.csv` (or via `/admin/metadata`).
>
> - **Queue A (`18` records):** `VERIFIED_AWAITING_HUMAN_APPROVAL` — primary official AMC SID PDFs with verified SHA-256 hashes.
> - **Queue B (`1` record):** `STG-152137-7` (`Helios Flexi Cap Fund`, AMFI `152137`) — **`HOLD_SOURCE_CONFLICT`** (`2024/05` URL path vs `2026-10-01` recorded effective date). Blocked from accidental approval.
> - Please fill in `decision` (`APPROVE` / `REJECT` / `HOLD`), `reviewer_id`, `reviewer_name`, `reason_or_notes`, and `timestamp_ist` for every row, then run `validate_review_worksheet.mjs` prior to submission.

---

## 2. Decision Criteria
- **`APPROVE`:** Source URL belongs to the official AMC/SEBI domain, SHA-256 matches, scheme code matches, and extracted metadata (`fundManager`, `benchmark`, `exitLoad`) accurately reflects the current statutory document. *(For `HOLD_SOURCE_CONFLICT`, requires an explicit resolution note documenting why the document is current.)*
- **`REJECT`:** Mandatory `reason_or_notes` required. Use when the source is superseded, mismatched, inaccurate, or fails statutory verification.
- **`HOLD`:** Mandatory `reason_or_notes` required. Use when further AMC clarification or a newer SID revision is pending.

## 3. Validation Command (Run After Completing Worksheet)
```powershell
node backend/data/evidence-notion5/validate_review_worksheet.mjs backend/data/evidence-notion5/task6_human_review_worksheet.csv
```
*(Blank worksheet rejection `VALIDATOR_EXIT=1` is expected fail-closed behavior.)*
