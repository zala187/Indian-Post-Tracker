# Task 6 — Compliance Officer Provisioning Final Guide

1. Organization Administrator designates the actual Compliance Officer (never developer/owner).
2. Run [`set_compliance_officer.ps1`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/set_compliance_officer.ps1):
   ```powershell
   .\backend\data\evidence-notion5\set_compliance_officer.ps1 -OfficerId "<actual-id>" -OfficerName "<actual-full-name>"
   ```
3. Existing `COMPLIANCE_API_KEY` is preserved untouched and never printed.
4. Restart the backend process and confirm unauthenticated requests to `/api/admin/metadata/pending` return `HTTP 401`.
