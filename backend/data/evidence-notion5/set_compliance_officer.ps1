# Task 6 — Safe Compliance Officer Identity Setup Script
# Preserves existing COMPLIANCE_API_KEY, rejects blank/placeholder identities, never prints secrets.
param(
    [Parameter(Mandatory = $true)][string]$OfficerId,
    [Parameter(Mandatory = $true)][string]$OfficerName
)

$ErrorActionPreference = "Stop"

$idTrim = $OfficerId.Trim()
$nameTrim = $OfficerName.Trim()
$placeholders = @("", "TODO", "CHANGE_ME", "PLACEHOLDER", "DEVELOPER", "REPO_OWNER", "ADMIN", "TEST", "DUMMY", "FAKE", "SAMPLE", "EXAMPLE", "USER")

if ([string]::IsNullOrWhiteSpace($idTrim) -or $idTrim -match "^<.*>$" -or $placeholders -contains $idTrim.ToUpper()) {
    throw "Refusing invalid or placeholder OfficerId."
}
if ([string]::IsNullOrWhiteSpace($nameTrim) -or $nameTrim -match "^<.*>$" -or $placeholders -contains $nameTrim.ToUpper()) {
    throw "Refusing invalid or placeholder OfficerName."
}

$env:COMPLIANCE_OFFICER_ID = $idTrim
$env:COMPLIANCE_OFFICER_NAME = $nameTrim

node -e "console.log({ apiKeySet: Boolean(process.env.COMPLIANCE_API_KEY?.trim()), officerIdSet: Boolean(process.env.COMPLIANCE_OFFICER_ID?.trim()), officerNameSet: Boolean(process.env.COMPLIANCE_OFFICER_NAME?.trim()) })"
Write-Host "Officer identity configured for current session. Existing COMPLIANCE_API_KEY preserved. Restart backend process to apply." -ForegroundColor Green
