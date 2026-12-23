# PDF-to-UI Comparison Matrix

Reference: *Mutual Fund Tracker Developer Specification & UI Blueprint* (4 core screens).
Note: The PDF binary was not present in the workspace tree during this audit; comparisons were verified directly against all four screen specifications in the request and live React source code.

| Screen | PDF Requirement | Previous UI | Difference | Correction Applied | Verification |
| --- | --- | --- | --- | --- | --- |
| Global | Clean customer-facing navigation | `DemoBanner`, `PRO` badge, `Metadata Approval / Sign-Off` link, `System Coverage` (hardcoded `1255`), `Backend Engine / Fastify:5001`, tech-stack footer | Internal/admin/developer elements exposed to ordinary users | Removed all from customer-facing shell; `/admin/metadata` route kept operational | Code verified + Vite build |
| Global | Top bar `Monthly Sync` button | `NAV: 05 Nov 2026`, `Portfolio: 30 Sep 2026 ✓`, `Verified Schema` | Extra dev/hardcoded badges; wrong button text | Replaced with single `Monthly Sync` button → `/admin/sync-logs` | Code verified + Vite build |
| 1 | Individual scheme-level default listing | Default `sort_by=family_aum` (`AUM (Family Scheme Corpus)`) | Defaulted to family-corpus sort | Changed default sort to `aum` (`AUM`) | Code verified + Vite build |
| 1 | `Search Mutual Fund` input | Long AMFI/ISIN technical placeholder | Verbose placeholder | Updated to `Search Mutual Fund...` | Code verified + Vite build |
| 1 | `All`, `Equity`, `Debt`, `Hybrid`, `Fund of Funds` tabs | `All Funds`, `Equity Funds`, `Debt Funds`, `Hybrid Funds`, `Fund of Funds` | Minor label drift | Renamed to exact PDF labels | Code verified + Vite build |
| 1 | AMC dropdown + Min/Max AUM + Min/Max TER + `Apply Filters` | Collapsed by default; no `Apply Filters` button | Hidden filters; missing button | Expanded by default (`useState(true)`) + added `Apply Filters` button | Code verified + Vite build |
| 1 | Sortable `AUM` and `Expense Ratio` columns | Non-clickable `<th>` headers | Missing inline column sorting | Added click-to-sort handlers with `↕`/`↑`/`↓` indicators | Code verified + Vite build |
| 1 | `View Stocks` row action | `View Portfolio` / `View Scheme` | Label mismatch | Changed to `View Stocks` | Code verified + Vite build |
| 1 | No hardcoded statutory banner | Extra banner citing `30 Sep 2026`, `57 verified schemes`, `07 Nov 2026` | Stale hardcoded counts/dates | Removed banner; dynamic `fund.portfolioMonth` in rows | Code verified + Vite build |
| 2 | `Back to All Funds` | `Back to Schemes Directory` | Label mismatch | Updated to `Back to All Funds` | Code verified + Vite build |
| 2 | Dynamic portfolio reporting date | Hardcoded `30 September 2026` / `05 Nov 2026` | Stale hardcoded dates | Replaced with dynamic `fund.portfolioMonth` / `fund.navDate` | Code verified + Vite build |
| 3 | `Back to Fund` | `All Securities` link → `/securities` | Wrong back target & label | Changed to `Back to Fund` button (`navigate(-1)`) | Code verified + Vite build |
| 4 | `Back to Website Home` | Missing | Missing required navigation link | Added `← Back to Website Home` link → `/funds` | Code verified + Vite build |
| 4 | `Monthly Batch Update Logs` heading | `Sync Disclosures & Logs` | Heading mismatch | Updated to `Monthly Batch Update Logs` | Code verified + Vite build |
| 4 | `Retry Failed Funds Now` button | `Retry Failed Funds` | Label mismatch | Updated to `Retry Failed Funds Now` | Code verified + Vite build |
| 4 | Real batch summary values | Hardcoded `08 Nov 2026, 23:43 IST`, `30 Sep 2026`, `57 portfolio-verified schemes` | Stale hardcoded text | Replaced with dynamic `summary` fields (`—` when absent) | Code verified + Vite build |
