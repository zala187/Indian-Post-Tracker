# Task 6 — Compliance Officer Decision Handoff Package

**Date:** `2026-12-20`  
**Status:** **`NO — HUMAN DECISIONS PENDING (0 AUTO-APPROVALS)`**  
**Source Package:** [`batch2_req20_reviewer_package.json`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/batch2_req20_reviewer_package.json)

---

## Queue A — `VERIFIED_AWAITING_HUMAN_APPROVAL` (`18` Records)

| Staging ID | Scheme Code | AMC | Scheme Name | Effective Date | SHA-256 Prefix | Extracted Metadata | Required Action |
|---|---|---|---|---|---|---|---|
| `STG-119421-1` | `119421` | `tata-mf` | Tata Money Market Fund | `2026-10-01` | `d3e1340a9126...` | FM: Amit Somani; Load: Nil | `[ ] APPROVE  [ ] REJECT` |
| `STG-148475-5` | `148475` | `baroda-bnp-paribas-mf` | Baroda BNP Paribas Large and Mid Cap fund | `2026-10-01` | `4566d17439d9...` | FM: Jitendra Sriram, Kirtan Mehta; Load: 10%/365d | `[ ] APPROVE  [ ] REJECT` |
| `STG-103491-13` | `103491` | `quantum-mf` | Quantum Value Fund | `2026-10-01` | `06eb8d2c2675...` | FM: George Thomas, Christy Mathai; Load: 2%/1% graded | `[ ] APPROVE  [ ] REJECT` |
| `STG-151753-15` | `151753` | `samco-mf` | Samco Active Momentum Fund | `2026-09-10` | `55061afcc49d...` | FM: 4 co-managers; Load: 1% <= 30d (Addendum 49/2026) | `[ ] APPROVE  [ ] REJECT` |
| `STG-152327-17` | `152327` | `zerodha-case-mf` | Zerodha CASE Nifty 1D Rate Liquid ETF | `2025-01-17` | `a6fecb45b1fa...` | FM: Kedarnath Mirajkar; Load: Nil | `[ ] APPROVE  [ ] REJECT` |
| `STG-153739-19` | `153739` | `capitalmind-mf` | Capitalmind Flexi Cap Fund | `2026-04-01` | `14164b4758cf...` | FM: Anoop Vijaykumar; Load: 1% <= 12m | `[ ] APPROVE  [ ] REJECT` |
| `STG-154705-21` | `154705` | `monarch-mf` | Monarch Overnight Fund | `2026-09-30` | `78d9cc885700...` | FM: Sanjay Motta; Load: Nil | `[ ] APPROVE  [ ] REJECT` |
| `STG-109472-23` | `109472` | `nippon-mf` | Nippon India Corporate Bond Fund | `2026-11-30` | `7c5a365a27de...` | FM: Vivek Sharma; BM: NIFTY Corp Bond A-II; Load: NIL | `[ ] APPROVE  [ ] REJECT` |
| `STG-118741-24` | `118741` | `nippon-mf` | Nippon India Index Fund - Nifty 50 Plan | `2026-11-30` | `a26fddb8647d...` | Load: Nil (FM/BM `null`) | `[ ] APPROVE  [ ] REJECT` |
| `STG-148721-25` | `148721` | `nippon-mf` | Nippon India Nifty 50 Value 20 Index Fund | `2026-11-30` | `5ad4e6c1c73d...` | Load: Nil (FM/BM `null`) | `[ ] APPROVE  [ ] REJECT` |
| `STG-118736-26` | `118736` | `nippon-mf` | Nippon India Balanced Advantage Fund | `2026-11-30` | `8793bec965f2...` | BM: CRISIL Hybrid 50+50 - Moderate Index | `[ ] APPROVE  [ ] REJECT` |
| `STG-118769-27` | `118769` | `nippon-mf` | Nippon India Quant Fund | `2026-11-30` | `4dc0383793bf...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |
| `STG-118759-28` | `118759` | `nippon-mf` | Nippon India Pharma Fund | `2026-11-30` | `908f796de7f5...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |
| `STG-118784-29` | `118784` | `nippon-mf` | Nippon India Value Fund | `2026-11-30` | `61aef1ff551d...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |
| `STG-118650-30` | `118650` | `nippon-mf` | Nippon India Multi Cap Fund | `2026-11-30` | `1c21b1a69c88...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |
| `STG-118632-31` | `118632` | `nippon-mf` | Nippon India Large Cap Fund | `2026-11-30` | `caf5e2626fdb...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |
| `STG-118585-32` | `118585` | `nippon-mf` | Nippon India Arbitrage Fund | `2026-11-30` | `808f2fd6df3b...` | BM: NIFTY 50 Arbitrage Index | `[ ] APPROVE  [ ] REJECT` |
| `STG-118668-33` | `118668` | `nippon-mf` | Nippon India Growth Mid Cap Fund | `2026-11-30` | `427776e37332...` | Verified PDF provenance; fields `null` | `[ ] APPROVE  [ ] REJECT` |

---

## Queue B — `HOLD_SOURCE_CONFLICT` (`1` Separate Case)

- **Staging ID:** `STG-152137-7` | **Scheme Code:** `152137` | **AMC:** `helios-mf` (`Helios Flexi Cap Fund`)
- **Source URL:** `https://www.heliosmf.in/wp-content/uploads/2024/05/SID-Helios-Flexi-Cap-Fund.pdf`
- **SHA-256:** `a0cf952f50e7077dd26af62a110247689512123a15729d55924131b4be3a5475`
- **Discrepancy:** Source URL path indicates `2024/05` publication while `effectiveDate` is recorded as `2026-10-01` — requires Compliance Officer verification of whether a newer SID revision supersedes this document.
- **Guard Status:** Blocked from accidental approval by backend (`400 CANNOT_APPROVE_CONFLICT_OR_MISMATCH`) and disabled Approve button in `/admin/metadata`.
- **Required Reviewer Action:** `[ ] CONFIRM CURRENT & RESOLVE HOLD  [ ] REJECT WITH MANDATORY REASON` (via `POST /api/admin/metadata/reject/STG-152137-7`).
