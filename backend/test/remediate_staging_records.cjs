const path = require('path');
const fs = require('fs');

async function remediate() {
  console.log('Remediating misaligned Task 11 staging records...');
  const stagingPath = path.resolve(__dirname, '../src/services/staging/metadataStagingService.js');
  const { MetadataStagingService } = await import('file:///' + stagingPath.replace(/\\/g, '/'));
  const stagingService = new MetadataStagingService();

  const recordsToReject = [
    {
      id: 'STG-103176-9',
      notes: 'REJECTED_MISALIGNED_SCOPE: Quantum Value Fund statutory SID was mistakenly staged under Quantum Liquid Fund (103176). Correct target scheme is Quantum Value Fund (AMFI: 103491).'
    },
    {
      id: 'STG-103176-10',
      notes: 'REJECTED_MISALIGNED_SCOPE: Duplicate of misaligned record STG-103176-9.'
    },
    {
      id: 'STG-149639-11',
      notes: 'REJECTED_MISALIGNED_SCOPE: Samco Active Momentum Fund statutory KIM & Notice No. 49/2026 was mistakenly staged under Samco Flexi Cap Fund (149639). Correct target scheme is Samco Active Momentum Fund (AMFI: 151753).'
    },
    {
      id: 'STG-149639-12',
      notes: 'REJECTED_MISALIGNED_SCOPE: Duplicate of misaligned record STG-149639-11.'
    }
  ];

  for (const item of recordsToReject) {
    const updated = stagingService.reviewRecord(item.id, 'REJECTED', 'ComplianceOfficer-01', item.notes);
    console.log(`Updated ${item.id}: status=${updated.reviewStatus}, notes="${updated.reviewNotes}"`);
  }

  console.log('Staging records remediation complete.');
}

remediate().catch(err => {
  console.error('Remediation error:', err);
  process.exit(1);
});
