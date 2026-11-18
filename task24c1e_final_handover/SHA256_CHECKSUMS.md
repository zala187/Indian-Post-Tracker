# TASK 24C-1E — SHA-256 CHECKSUMS MANIFEST

**Directory:** `task24c1e_final_handover`  
**Timestamp:** 2026-11-16T16:20:35.299Z  
**Integrity Status:** ALL COPIED FILES VERIFIED BYTE-FOR-BYTE  

| File Name | Size (Bytes) | SHA-256 Checksum | Original Source Comparison |
| :--- | :---: | :--- | :--- |
| `duplicate_positions_audit.json` | 20,083 | `95ff953323f376befeabe6c6570e912805705e1c7d56933e621207e54a453bc8` | **N/A (Generated Handover Evidence)** |
| `eight_category_unrounded_reconciliation.json` | 3,536 | `0edcad806b308b8e868701e72cf87f116f7cebac7536e088800adb787bd41272` | **N/A (Generated Handover Evidence)** |
| `ICICI Prudential Balanced Advantage Fund.xlsx` | 216,671 | `79b93a165bc43fae5992ea7e3147c86d99b2f81d30d073f365ef97c5711825ce` | **EXACT MATCH** |
| `micro_holdings_footnote341_evidence.json` | 3,217 | `1150f0ec6f57b43af673fb88267f84b3b082395a7a2b64733003c93d82f04799` | **N/A (Generated Handover Evidence)** |
| `position_level_extraction_217.csv` | 63,299 | `5d9f66fac7dc2fcadfee377ba1120063c7ee0bacdef86b2a0212cf15c2b66a1c` | **N/A (Generated Handover Evidence)** |
| `position_level_extraction_217.json` | 130,896 | `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` | **N/A (Generated Handover Evidence)** |
| `run_task24c1d_audit.cjs` | 19,859 | `fed54c3451907111185e4de7e89d2c5a164df1fa10d22cb18a41d040e69ddd01` | **EXACT MATCH** |
| `run_task24c1d_audit_output.txt` | 1,297 | `fdfc358ddab42eabbf16b720cfd86c5b28ec2125a27f0cde3b9671048337b3cf` | **N/A (Generated Handover Evidence)** |
| `task24c1c_independent_classification_reconciliation.json` | 148,415 | `c0d36e4b38ea74fb6993362f865b02868e1f0bedfd3e1cd3c8b0586d5dfbaaaf` | **EXACT MATCH** |
| `task24c1c_independent_classification_reconciliation.md` | 61,299 | `408acabdea97cb18e85f2cff281b1a399095ed4e4fe6fb916ab45ded929793c9` | **EXACT MATCH** |

---

### Verification Commands
To independently verify these checksums in PowerShell:

```powershell
Get-ChildItem -Path "task24c1e_final_handover" | Get-FileHash -Algorithm SHA256 | Format-Table -AutoSize
```
