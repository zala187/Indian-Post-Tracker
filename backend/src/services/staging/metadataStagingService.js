// Metadata Staging Service
// Provides an isolated staging repository for extracted factsheet/SID metadata.
// Strictly isolated from production mutual_funds table. Zero production writes.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STAGING_DIR = path.resolve(process.cwd(), 'backend/data/staging');
export const STAGING_FILE = path.join(STAGING_DIR, 'metadata_staging_records.json');

export class MetadataStagingService {
  constructor() {
    this._ensureStagingDirectory();
  }

  _ensureStagingDirectory() {
    if (!fs.existsSync(STAGING_DIR)) {
      fs.mkdirSync(STAGING_DIR, { recursive: true });
    }
    if (!fs.existsSync(STAGING_FILE)) {
      fs.writeFileSync(STAGING_FILE, JSON.stringify([], null, 2), 'utf8');
    }
  }

  loadStagingRecords() {
    this._ensureStagingDirectory();
    try {
      const data = fs.readFileSync(STAGING_FILE, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  saveStagingRecords(records) {
    this._ensureStagingDirectory();
    fs.writeFileSync(STAGING_FILE, JSON.stringify(records, null, 2), 'utf8');
  }

  /**
   * Stage an extraction result. Handles duplicate detection and staging isolation.
   */
  stageMetadata(extractionResult) {
    const records = this.loadStagingRecords();

    // Check for exact duplicate (same scheme code + same document SHA-256)
    const existingIndex = records.findIndex(
      r => r.schemeCode === extractionResult.schemeCode && (r.documentSha256 === extractionResult.sha256 || r.sha256 === extractionResult.sha256)
    );

    const stagingId = `STG-${extractionResult.schemeCode}-${records.length + 1}`;

    const stagingRecord = {
      id: stagingId,
      schemeCode: extractionResult.schemeCode,
      amcCode: extractionResult.amcCode,
      schemeName: extractionResult.schemeName,
      planType: extractionResult.planType,
      optionType: extractionResult.optionType,
      proposedFundManager: extractionResult.fundManager,
      proposedExitLoad: extractionResult.exitLoad,
      benchmark: extractionResult.benchmark || null,
      sourceUrl: extractionResult.sourceUrl,
      documentType: extractionResult.documentType,
      documentPublicationDate: extractionResult.publicationDate,
      documentEffectiveDate: extractionResult.effectiveDate,
      documentSha256: extractionResult.sha256,
      sha256: extractionResult.sha256,
      managerPageNumber: extractionResult.managerPage,
      exitLoadPageNumber: extractionResult.exitLoadPage,
      rawExtractedManagerText: extractionResult.rawExtractedManagerText,
      rawExtractedExitLoadText: extractionResult.rawExtractedExitLoadText,
      structuredExitLoadSchedule: extractionResult.structuredExitLoadSchedule || null,
      exitLoadExemptions: extractionResult.exitLoadExemptions || null,
      sourceAuditNotes: extractionResult.sourceAuditNotes || null,
      planMatchingEvidence: extractionResult.planMatchingEvidence,
      isAddendumOverride: extractionResult.isAddendumOverride || false,
      controllingAddendumRef: extractionResult.controllingAddendumRef || null,
      reviewStatus: 'PENDING_APPROVAL',
      isDuplicate: existingIndex !== -1,
      duplicateRefId: existingIndex !== -1 ? records[existingIndex].id : null,
      stagedAt: new Date().toISOString(),
      reviewedBy: null,
      reviewedAt: null,
      reviewNotes: null
    };

    if (existingIndex !== -1) {
      // Duplicate document detected - update existing or append as duplicate
      stagingRecord.reviewStatus = 'QUARANTINED_DUPLICATE';
      stagingRecord.reviewNotes = `Identical document SHA-256 already staged in ${records[existingIndex].id}`;
    }

    records.push(stagingRecord);
    this.saveStagingRecords(records);

    return stagingRecord;
  }

  /**
   * Get staged records by scheme code
   */
  getRecordsByScheme(schemeCode) {
    const records = this.loadStagingRecords();
    return records.filter(r => r.schemeCode === schemeCode);
  }

  /**
   * Human review decision handler (strictly separate from extraction)
   */
  reviewRecord(id, decision, reviewer, notes = '') {
    const records = this.loadStagingRecords();
    const record = records.find(r => r.id === id);
    if (!record) {
      throw new Error(`Staging record ${id} not found.`);
    }

    if (!['APPROVED', 'REJECTED', 'QUARANTINED'].includes(decision)) {
      throw new Error(`Invalid decision: ${decision}. Must be APPROVED, REJECTED, or QUARANTINED.`);
    }

    record.reviewStatus = decision;
    record.reviewedBy = reviewer;
    record.reviewedAt = new Date().toISOString();
    record.reviewNotes = notes;

    this.saveStagingRecords(records);
    return record;
  }
}
