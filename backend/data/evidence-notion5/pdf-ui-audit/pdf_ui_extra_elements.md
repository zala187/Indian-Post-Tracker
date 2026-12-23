# PDF-to-UI Extra Elements Removed

| File | Extra Element | Reason Removed |
| --- | --- | --- |
| `frontend/src/App.jsx` | `<DemoBanner />` (`AUTHENTIC FINANCIAL DISCLOSURES`, `mf_tracker_v2 • 07 Nov 2026 Live`, `Zero demo data.`) | Extra developer banner with hardcoded date & DB name |
| `frontend/src/App.jsx` | Footer tech stack (`Fastify 5 • Prisma ORM • PostgreSQL 18 • React 18 + Tailwind`, `mf_tracker_v2`) | Internal implementation details |
| `frontend/src/components/Navbar.jsx` | `NAV: 05 Nov 2026` badge & `Verified Schema` badge | Extra dev badges & hardcoded fallback date |
| `frontend/src/components/Sidebar.jsx` | `PRO` badge next to brand name | Unsupported marketing badge |
| `frontend/src/components/Sidebar.jsx` | `Metadata Approval` / `Sign-Off` link (`/admin/metadata`) | Internal admin workflow (route preserved, hidden from customer nav) |
| `frontend/src/components/Sidebar.jsx` | `System Coverage` widget (hardcoded `holdingsCount: 1255`) | Stale hardcoded count |
| `frontend/src/components/Sidebar.jsx` | `Backend Engine / Fastify:5001` card with hardcoded fallback dates | Internal server port & stale dates |
| `frontend/src/pages/FundExplorer.jsx` | Extra Statutory Freshness Alert Banner (`30 Sep 2026`, `57 verified schemes`, `07 Nov 2026`) | Stale hardcoded text not in PDF Screen 1 |
| `frontend/src/pages/SyncLogs.jsx` | Hardcoded `57 portfolio-verified schemes`, `10 candidate schemes`, `08 Nov 2026, 23:43 IST`, `30 Sep 2026` | Stale hardcoded counts/dates |

## Checked & Not Present in Main UI
- `Fund Families` default grouping toggle — not present in `FundExplorer.jsx` (API already returns scheme rows; default sort changed `family_aum` → `aum`).
- `All AMFI Variants` toggle — not present in current `FundExplorer.jsx`.
- `Metrics Definition Guide` modal/link — not present in current `frontend/src/`.
- `SEBI Compliant` badge — not present as a standalone badge in current `frontend/src/`.
