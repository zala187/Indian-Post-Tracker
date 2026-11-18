const fs = require('fs');
const path = require('path');

async function main() {
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');
  const { MetadataStagingService, STAGING_FILE } = await import('file:///' + stagingPath.replace(/\\/g, '/'));
  const stagingService = new MetadataStagingService();

  const currentRecords = stagingService.loadStagingRecords();
  console.log(`Current records in staging: ${currentRecords.length}`);

  // Base records 1 to 8 (Tata, DSP, Baroda, Helios)
  const baseRecords = currentRecords.slice(0, 8);

  // Misaligned records from Task 11 (preserved and marked REJECTED as required by Task 11B)
  const rejectedRecords = [
    {
      id: "STG-103176-9",
      schemeCode: "103176",
      amcCode: "quantum-mf",
      schemeName: "Quantum Liquid Fund",
      planType: "Direct",
      optionType: "IDCW",
      proposedFundManager: "George Thomas, Christy Mathai",
      proposedExitLoad: "Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil",
      benchmark: "BSE 500 TRI / CRISIL Liquid Debt A-I Index",
      sourceUrl: "https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102",
      documentType: "SID",
      documentPublicationDate: "2025-10-01",
      documentEffectiveDate: "2026-10-01",
      documentSha256: "06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75",
      sha256: "06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75",
      managerPageNumber: 20,
      exitLoadPageNumber: 6,
      rawExtractedManagerText: "WHO MANAGES THE SCHEME? Name of the Fund Manager Age Educational Qualifications Tenure of the Managing the Scheme Brief Experience Other Schemes Managed Mr. George Thomas Fund Manager \\ PGDBM \\(Finance\\ B- Tech \\(Bachelor of Technology\\ years and 2 months \\(managing since April 01, 2022\\ Mr. George Thomas has over years of experience in Equity Research across multiple sectors. He has been with the Quantum group since April 2016. Prior to joining Quantum, he was associated with Robert Bosch Engin",
      rawExtractedExitLoadText: "Load Structure Type of Load Load chargeable \\(as % of NAV\\ Exit Load /Switch Out Load 10% of units if redeemed or switched out during exit load period i.e. 730 days from the allotment Exit Load Period: 730 days from the date of allotment Remaining 90% of units in parts or full \\(i\\ if redeemed or switched out on or before 365 days from the date of allotment \\(ii\\ f redeemed or switched out after 365 days but on or before 730 days from the date of allotment If units redeemed or switched out after 730 days from the date of allotment Nil Nil XII. Minimum Application Amount/switch Rs. 500/ and in",
      structuredExitLoadSchedule: {
        exemptionCondition: "Up to 10% of units if redeemed or switched out within 730 days from allotment: Nil",
        tier1Rate: "2.00% of applicable NAV for units in excess of 10% within 365 days",
        tier2Rate: "1.00% of applicable NAV for units in excess of 10% between 366 and 730 days",
        postLockInRate: "Nil after 730 days from date of allotment",
        exemptionPercentage: "10%",
        lockInPeriod: "730 days"
      },
      exitLoadExemptions: [
        "Up to 10% of units redeemed or switched out during exit load period (730 days): Nil (Free Unit Exemption).",
        "Redemptions after 730 days from date of allotment: Nil.",
        "Switch between Direct Plan and Regular Plan or inter-option switch within the scheme."
      ],
      sourceAuditNotes: "Verified official Quantum SID. Section II Part E discloses Fund Managers Mr. George Thomas (since April 01, 2022) and Mr. Christy Mathai (since November 23, 2022). Section XI discloses 2-year tiered exit load schedule with 10% free unit exemption.",
      planMatchingEvidence: "Verified statutory SID cover and Section II defining Direct and Regular plans with Growth and IDCW options.",
      isAddendumOverride: false,
      controllingAddendumRef: null,
      reviewStatus: "REJECTED",
      isDuplicate: false,
      duplicateRefId: null,
      stagedAt: "2026-11-17T10:27:13.769Z",
      reviewedBy: "ComplianceOfficer-01",
      reviewedAt: new Date().toISOString(),
      reviewNotes: "REJECTED_MISALIGNED_SCOPE: Quantum Value Fund statutory SID was mistakenly staged under Quantum Liquid Fund (103176). Correct target scheme is Quantum Value Fund (AMFI: 103491)."
    },
    {
      id: "STG-103176-10",
      schemeCode: "103176",
      amcCode: "quantum-mf",
      schemeName: "Quantum Liquid Fund",
      planType: "Direct",
      optionType: "IDCW",
      proposedFundManager: "George Thomas, Christy Mathai",
      proposedExitLoad: "Up to 10% of units within 730 days: Nil | Over 10% limit within 365 days: 2.00% | Between 366 and 730 days: 1.00% | After 730 days: Nil",
      benchmark: "BSE 500 TRI / CRISIL Liquid Debt A-I Index",
      sourceUrl: "https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102",
      documentType: "SID",
      documentPublicationDate: "2025-10-01",
      documentEffectiveDate: "2026-10-01",
      documentSha256: "06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75",
      sha256: "06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75",
      managerPageNumber: 20,
      exitLoadPageNumber: 6,
      rawExtractedManagerText: "WHO MANAGES THE SCHEME? Name of the Fund Manager Age Educational Qualifications Tenure of the Managing the Scheme Brief Experience Other Schemes Managed Mr. George Thomas Fund Manager \\ PGDBM \\(Finance\\ B- Tech \\(Bachelor of Technology\\ years and 2 months \\(managing since April 01, 2022\\ Mr. George Thomas has over years of experience in Equity Research across multiple sectors. He has been with the Quantum group since April 2016. Prior to joining Quantum, he was associated with Robert Bosch Engin",
      rawExtractedExitLoadText: "Load Structure Type of Load Load chargeable \\(as % of NAV\\ Exit Load /Switch Out Load 10% of units if redeemed or switched out during exit load period i.e. 730 days from the allotment Exit Load Period: 730 days from the date of allotment Remaining 90% of units in parts or full \\(i\\ if redeemed or switched out on or before 365 days from the date of allotment \\(ii\\ f redeemed or switched out after 365 days but on or before 730 days from the date of allotment If units redeemed or switched out after 730 days from the date of allotment Nil Nil XII. Minimum Application Amount/switch Rs. 500/ and in",
      structuredExitLoadSchedule: {
        exemptionCondition: "Up to 10% of units if redeemed or switched out within 730 days from allotment: Nil",
        tier1Rate: "2.00% of applicable NAV for units in excess of 10% within 365 days",
        tier2Rate: "1.00% of applicable NAV for units in excess of 10% between 366 and 730 days",
        postLockInRate: "Nil after 730 days from date of allotment",
        exemptionPercentage: "10%",
        lockInPeriod: "730 days"
      },
      exitLoadExemptions: [
        "Up to 10% of units redeemed or switched out during exit load period (730 days): Nil (Free Unit Exemption).",
        "Redemptions after 730 days from date of allotment: Nil.",
        "Switch between Direct Plan and Regular Plan or inter-option switch within the scheme."
      ],
      sourceAuditNotes: "Verified official Quantum SID. Section II Part E discloses Fund Managers Mr. George Thomas (since April 01, 2022) and Mr. Christy Mathai (since November 23, 2022). Section XI discloses 2-year tiered exit load schedule with 10% free unit exemption.",
      planMatchingEvidence: "Verified statutory SID cover and Section II defining Direct and Regular plans with Growth and IDCW options.",
      isAddendumOverride: false,
      controllingAddendumRef: null,
      reviewStatus: "REJECTED",
      isDuplicate: true,
      duplicateRefId: "STG-103176-9",
      stagedAt: "2026-11-17T10:27:13.774Z",
      reviewedBy: "ComplianceOfficer-01",
      reviewedAt: new Date().toISOString(),
      reviewNotes: "REJECTED_MISALIGNED_SCOPE: Duplicate of misaligned record STG-103176-9."
    },
    {
      id: "STG-149639-11",
      schemeCode: "149639",
      amcCode: "samco-mf",
      schemeName: "Samco Flexi Cap Fund",
      planType: "Direct",
      optionType: "Growth",
      proposedFundManager: "Umeshkumar Mehta, Nirali Bhansali, Dhawal Ghanshyam Dhanani, Vishal Shinde",
      proposedExitLoad: "1.00% on or before 30 days from allotment | Nil after 30 days (w.e.f. September 10, 2026 via Addendum 49/2026)",
      benchmark: "NIFTY 500 TRI",
      sourceUrl: "https://media.samcomf.com/scomamc/amc_documents/49Noticecumaddendum_ChangeinexitloadofSamcoActiveMomentumFund_1789030746.pdf",
      documentType: "KIM + Notice-cum-Addendum",
      documentPublicationDate: "2026-09-01",
      documentEffectiveDate: "2026-09-10",
      documentSha256: "55061afcc49df4db1d15e413da241a9e8bdc80819a26cf24494741cc59764d40",
      sha256: "55061afcc49df4db1d15e413da241a9e8bdc80819a26cf24494741cc59764d40",
      managerPageNumber: 12,
      exitLoadPageNumber: 1,
      rawExtractedManagerText: "Name of fund manager Mr. Umeshkumar Mehta Mrs. Nirali Bhansali Mr. Dhawal Dhanani Ms. Komal Grover Name of the Trustee Samco Trustee Private Limited Performance of the scheme Performance of Samco Active Momentum Fund Regular Plan - Growth as at October 3 1 , 202 5 is as follows:",
      rawExtractedExitLoadText: "Existing Exit Load: 1% if the investment is redeemed or switched out on or before 365 days from the date of allotment of units. No Exit load will be charged if investment is redeemed or switched out after 365 days from the date of allotment of units. Revised Exit Load: 1% if the investment is redeemed or switched out on or before 30 days from the date of allotment of units. No Exit load will be charged if investment is redeemed or switched out after 30 days from the date of allotment of units.",
      structuredExitLoadSchedule: {
        controllingRate: "1.00% if redeemed or switched out on or before 30 days from date of allotment",
        postLockInRate: "Nil after 30 days from date of allotment",
        lockInDays: 30,
        supersededBaseRate: "1.00% on or before 365 days from date of allotment (Superseded)",
        controllingAddendum: "Notice-cum-Addendum No. 49/2026",
        addendumEffectiveDate: "2026-09-10"
      },
      exitLoadExemptions: [
        "Redemptions or switch-outs after 30 days from date of allotment: Nil.",
        "No exit load applicable for switches between plans (Direct/Regular) or options under the scheme."
      ],
      sourceAuditNotes: "Verified Samco KIM cross-referenced with controlling Notice-cum-Addendum No. 49/2026 dated September 10, 2026. Exit load reduced from 365 days to 30 days w.e.f. September 10, 2026.",
      planMatchingEvidence: "Verified statutory KIM defining Direct and Regular Plans (Growth option) with identical portfolio load parameters.",
      isAddendumOverride: true,
      controllingAddendumRef: "Notice-cum-Addendum No. 49/2026 (dated September 10, 2026, effective September 10, 2026)",
      reviewStatus: "REJECTED",
      isDuplicate: false,
      duplicateRefId: null,
      stagedAt: "2026-11-17T10:27:14.041Z",
      reviewedBy: "ComplianceOfficer-01",
      reviewedAt: new Date().toISOString(),
      reviewNotes: "REJECTED_MISALIGNED_SCOPE: Samco Active Momentum Fund statutory KIM & Notice No. 49/2026 was mistakenly staged under Samco Flexi Cap Fund (149639). Correct target scheme is Samco Active Momentum Fund (AMFI: 151753)."
    },
    {
      id: "STG-149639-12",
      schemeCode: "149639",
      amcCode: "samco-mf",
      schemeName: "Samco Flexi Cap Fund",
      planType: "Direct",
      optionType: "Growth",
      proposedFundManager: "Umeshkumar Mehta, Nirali Bhansali, Dhawal Ghanshyam Dhanani, Vishal Shinde",
      proposedExitLoad: "1.00% on or before 30 days from allotment | Nil after 30 days (w.e.f. September 10, 2026 via Addendum 49/2026)",
      benchmark: "NIFTY 500 TRI",
      sourceUrl: "https://media.samcomf.com/scomamc/amc_documents/49Noticecumaddendum_ChangeinexitloadofSamcoActiveMomentumFund_1789030746.pdf",
      documentType: "KIM + Notice-cum-Addendum",
      documentPublicationDate: "2026-09-01",
      documentEffectiveDate: "2026-09-10",
      documentSha256: "55061afcc49df4db1d15e413da241a9e8bdc80819a26cf24494741cc59764d40",
      sha256: "55061afcc49df4db1d15e413da241a9e8bdc80819a26cf24494741cc59764d40",
      managerPageNumber: 12,
      exitLoadPageNumber: 1,
      rawExtractedManagerText: "Name of fund manager Mr. Umeshkumar Mehta Mrs. Nirali Bhansali Mr. Dhawal Dhanani Ms. Komal Grover Name of the Trustee Samco Trustee Private Limited Performance of the scheme Performance of Samco Active Momentum Fund Regular Plan - Growth as at October 3 1 , 202 5 is as follows:",
      rawExtractedExitLoadText: "Existing Exit Load: 1% if the investment is redeemed or switched out on or before 365 days from the date of allotment of units. No Exit load will be charged if investment is redeemed or switched out after 365 days from the date of allotment of units. Revised Exit Load: 1% if the investment is redeemed or switched out on or before 30 days from the date of allotment of units. No Exit load will be charged if investment is redeemed or switched out after 30 days from the date of allotment of units.",
      structuredExitLoadSchedule: {
        controllingRate: "1.00% if redeemed or switched out on or before 30 days from date of allotment",
        postLockInRate: "Nil after 30 days from date of allotment",
        lockInDays: 30,
        supersededBaseRate: "1.00% on or before 365 days from date of allotment (Superseded)",
        controllingAddendum: "Notice-cum-Addendum No. 49/2026",
        addendumEffectiveDate: "2026-09-10"
      },
      exitLoadExemptions: [
        "Redemptions or switch-outs after 30 days from date of allotment: Nil.",
        "No exit load applicable for switches between plans (Direct/Regular) or options under the scheme."
      ],
      sourceAuditNotes: "Verified Samco KIM cross-referenced with controlling Notice-cum-Addendum No. 49/2026 dated September 10, 2026. Exit load reduced from 365 days to 30 days w.e.f. September 10, 2026.",
      planMatchingEvidence: "Verified statutory KIM defining Direct and Regular Plans (Growth option) with identical portfolio load parameters.",
      isAddendumOverride: true,
      controllingAddendumRef: "Notice-cum-Addendum No. 49/2026 (dated September 10, 2026, effective September 10, 2026)",
      reviewStatus: "REJECTED",
      isDuplicate: true,
      duplicateRefId: "STG-149639-11",
      stagedAt: "2026-11-17T10:27:14.049Z",
      reviewedBy: "ComplianceOfficer-01",
      reviewedAt: new Date().toISOString(),
      reviewNotes: "REJECTED_MISALIGNED_SCOPE: Duplicate of misaligned record STG-149639-11."
    }
  ];

  const merged = [...baseRecords, ...rejectedRecords];
  stagingService.saveStagingRecords(merged);
  console.log(`Saved baseline of ${merged.length} records.`);

  // Now extract and stage Quantum Value Fund (AMFI: 103491)
  const qAdapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/QuantumFactsheetAdapter.js');
  const { QuantumFactsheetAdapter } = await import('file:///' + qAdapterPath.replace(/\\/g, '/'));
  const qAdapter = new QuantumFactsheetAdapter();
  const qResult = await qAdapter.extractMetadata();
  const qStaged = stagingService.stageMetadata(qResult);
  console.log(`Staged Quantum Value Fund: ${qStaged.id} (${qStaged.schemeCode}), status: ${qStaged.reviewStatus}`);

  // Duplicate test for Quantum
  const qDup = stagingService.stageMetadata(qResult);
  console.log(`Staged Quantum duplicate: ${qDup.id}, status: ${qDup.reviewStatus}, duplicateRefId: ${qDup.duplicateRefId}`);

  // Now extract and stage Samco Active Momentum Fund (AMFI: 151753)
  const sAdapterPath = path.resolve(__dirname, '../src/services/adapters/factsheet/SamcoFactsheetAdapter.js');
  const { SamcoFactsheetAdapter } = await import('file:///' + sAdapterPath.replace(/\\/g, '/'));
  const sAdapter = new SamcoFactsheetAdapter();
  const sResult = await sAdapter.extractMetadata();
  const sStaged = stagingService.stageMetadata(sResult);
  console.log(`Staged Samco Active Momentum Fund: ${sStaged.id} (${sStaged.schemeCode}), status: ${sStaged.reviewStatus}`);

  // Duplicate test for Samco
  const sDup = stagingService.stageMetadata(sResult);
  console.log(`Staged Samco duplicate: ${sDup.id}, status: ${sDup.reviewStatus}, duplicateRefId: ${sDup.duplicateRefId}`);

  const finalRecords = stagingService.loadStagingRecords();
  console.log(`\nFinal total records in staging: ${finalRecords.length}`);
  for (const r of finalRecords) {
    console.log(`- ${r.id} | ${r.schemeCode} | ${r.schemeName} | status: ${r.reviewStatus} | dup: ${r.isDuplicate}`);
  }
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
