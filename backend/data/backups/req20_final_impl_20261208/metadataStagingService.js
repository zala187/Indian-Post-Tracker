// Metadata Staging Service
// Provides an isolated staging repository for extracted factsheet/SID metadata.
// Supports primary 38-row ledger plus validated secondary batches without mutating production tables.

import fs from 'fs';
import path from 'path';
import {
  SECONDARY_BATCH_REGISTRY,
  validateSecondaryRecord,
} from './secondaryBatchValidator.js';

export const STAGING_DIR = path.resolve(process.cwd(), 'backend/data/staging');
export const STAGING_FILE = path.join(STAGING_DIR, 'metadata_staging_records.json');

export class MetadataStagingService {
  constructor(options = {}) {
    this.stagingFile = options.stagingFile || STAGING_FILE;
    this.stagingDir = path.dirname(this.stagingFile);
    this.rootDir = options.rootDir || process.cwd();
    this.secondaryBatches = Array.isArray(options.secondaryBatches)
      ? options.secondaryBatches
      : (path.resolve(this.stagingFile) === path.resolve(STAGING_FILE) ? SECONDARY_BATCH_REGISTRY : []);
    this._ensureStagingDirectory();
  }

  _ensureStagingDirectory() {
    if (!fs.existsSync(this.stagingDir)) {
      fs.mkdirSync(this.stagingDir, { recursive: true });
    }
    if (!fs.existsSync(this.stagingFile)) {
      fs.writeFileSync(this.stagingFile, JSON.stringify([], null, 2), 'utf8');
    }
  }

  _readJsonArray(filePath) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Loads ONLY the primary 38-row ledger (metadata_staging_records.json).
   */
  loadPrimaryStagingRecords() {
    this._ensureStagingDirectory();
    return this._readJsonArray(this.stagingFile);
  }

  /**
   * Loads and strictly validates all registered secondary staging batches.
   * Never silently drops invalid records; throws descriptive error on failure.
   */
  loadSecondaryStagingRecords(options = {}) {
    const primaryRecords = options.primaryRecords || this.loadPrimaryStagingRecords();
    const seenIds = new Set(primaryRecords.map(r => r.id));
    const seenTuples = new Set();
    const secondaryRecords = [];

    for (const batchMeta of this.secondaryBatches) {
      const batchPath = batchMeta.filePath
        ? path.resolve(batchMeta.filePath)
        : path.resolve(this.rootDir, batchMeta.relativeFilePath);

      if (!fs.existsSync(batchPath)) {
        continue;
      }

      let rawRecords;
      try {
        rawRecords = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
      } catch (err) {
        const parseErr = new Error(`Secondary batch "${batchMeta.batchId}" is invalid JSON: ${err.message}`);
        parseErr.code = 'SECONDARY_BATCH_PARSE_ERROR';
        throw parseErr;
      }

      if (!Array.isArray(rawRecords)) {
        const shapeErr = new Error(`Secondary batch "${batchMeta.batchId}" must contain a JSON array.`);
        shapeErr.code = 'SECONDARY_BATCH_INVALID_SHAPE';
        throw shapeErr;
      }

      const errors = [];
      for (const rec of rawRecords) {
        const res = validateSecondaryRecord(rec, {
          requireValidId: true,
          requirePendingOnly: Boolean(options.requirePendingOnly),
          seenIds,
          seenTuples,
          verifyDiskPdf: Boolean(options.verifyDiskPdf),
          rootDir: this.rootDir,
        });

        if (!res.valid) {
          errors.push({ id: rec?.id || null, schemeCode: rec?.schemeCode || null, errors: res.errors });
        } else {
          secondaryRecords.push({
            ...rec,
            sourceBatch: rec.sourceBatch || batchMeta.batchId,
            sourceBatchFile: rec.sourceBatchFile || batchMeta.relativeFilePath,
            evidenceLedgerPath: rec.evidenceLedgerPath || batchMeta.evidenceLedgerPath,
          });
        }
      }

      if (errors.length > 0) {
        const valErr = new Error(
          `Secondary batch "${batchMeta.batchId}" failed validation on ${errors.length} record(s): ${JSON.stringify(errors.slice(0, 5))}`
        );
        valErr.code = 'SECONDARY_BATCH_VALIDATION_FAILED';
        valErr.details = errors;
        throw valErr;
      }
    }

    return secondaryRecords;
  }

  /**
   * Loads primary ledger plus validated secondary batches (default) with non-destructive source traceability.
   */
  loadStagingRecords(options = {}) {
    const includeSecondary = options.includeSecondaryBatches !== false;
    const rawPrimary = this.loadPrimaryStagingRecords();
    const annotatedPrimary = rawPrimary.map(r => ({
      ...r,
      sourceBatch: r.sourceBatch || 'PRIMARY_38_ROW_LEDGER',
      sourceBatchFile: r.sourceBatchFile || 'backend/data/staging/metadata_staging_records.json',
    }));

    if (!includeSecondary || this.secondaryBatches.length === 0) {
      return annotatedPrimary;
    }

    const secondary = this.loadSecondaryStagingRecords({
      primaryRecords: rawPrimary,
      verifyDiskPdf: Boolean(options.verifyDiskPdf),
      requirePendingOnly: Boolean(options.requirePendingOnly),
    });

    return [...annotatedPrimary, ...secondary];
  }

  /**
   * Persists records back to their respective batch files without polluting the untouched 38-row ledger.
   */
  saveStagingRecords(records) {
    this._ensureStagingDirectory();
    const secondaryBatchIds = new Set(this.secondaryBatches.map(b => b.batchId));

    const primaryOut = [];
    const secondaryByBatch = new Map(this.secondaryBatches.map(b => [b.batchId, []]));

    for (const r of records) {
      const batchId = r.sourceBatch;
      if (batchId && batchId !== 'PRIMARY_38_ROW_LEDGER' && secondaryBatchIds.has(batchId)) {
        secondaryByBatch.get(batchId).push(r);
      } else {
        // Strip transient read annotations added only in memory for primary ledger
        const cleanPrimary = { ...r };
        if (cleanPrimary.sourceBatch === 'PRIMARY_38_ROW_LEDGER') delete cleanPrimary.sourceBatch;
        if (cleanPrimary.sourceBatchFile === 'backend/data/staging/metadata_staging_records.json') delete cleanPrimary.sourceBatchFile;
        primaryOut.push(cleanPrimary);
      }
    }

    // Write primary file only if its serialized content actually changed
    const currentPrimaryRaw = fs.existsSync(this.stagingFile) ? fs.readFileSync(this.stagingFile, 'utf8') : '';
    const nextPrimarySerialized = JSON.stringify(primaryOut, null, 2);
    if (currentPrimaryRaw.trim() !== nextPrimarySerialized.trim()) {
      fs.writeFileSync(this.stagingFile, nextPrimarySerialized, 'utf8');
    }

    // Write any modified secondary batch back to its own isolated file
    for (const batchMeta of this.secondaryBatches) {
      const batchPath = batchMeta.filePath
        ? path.resolve(batchMeta.filePath)
        : path.resolve(this.rootDir, batchMeta.relativeFilePath);
      if (!fs.existsSync(batchPath)) continue;
      const list = secondaryByBatch.get(batchMeta.batchId) || [];
      const currentRaw = fs.readFileSync(batchPath, 'utf8');
      const nextSerialized = JSON.stringify(list, null, 2) + '\n';
      if (currentRaw.trim() !== nextSerialized.trim()) {
        fs.writeFileSync(batchPath, nextSerialized, 'utf8');
      }
    }
  }

  /**
   * Stage an extraction result into the primary ledger. Handles duplicate detection and staging isolation.
   */
  stageMetadata(extractionResult) {
    const records = this.loadPrimaryStagingRecords();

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
      reviewNotes: null,
    };

    if (existingIndex !== -1) {
      stagingRecord.reviewStatus = 'QUARANTINED_DUPLICATE';
      stagingRecord.reviewNotes = `Identical document SHA-256 already staged in ${records[existingIndex].id}`;
    }

    records.push(stagingRecord);
    this.saveStagingRecords(records);

    return stagingRecord;
  }

  /**
   * Get staged records by scheme code across primary and secondary batches.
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
