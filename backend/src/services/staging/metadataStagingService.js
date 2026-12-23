import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STAGING_DIR = path.resolve(__dirname, '../../../data/staging');
export const STAGING_FILE = path.join(STAGING_DIR, 'metadata_staging_records.json');
const LOCK_FILE = `${STAGING_FILE}.lock`;

export class MetadataStagingService {
  constructor() {
    this._ensureStagingDirectory();
  }

  _ensureStagingDirectory() {
    fs.mkdirSync(STAGING_DIR, { recursive: true });

    if (!fs.existsSync(STAGING_FILE)) {
      const fd = fs.openSync(STAGING_FILE, 'wx');
      try {
        fs.writeFileSync(fd, JSON.stringify([], null, 2), 'utf8');
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
    }
  }

  _withFileLock(operation) {
    const startedAt = Date.now();
    let lockFd;

    while (lockFd === undefined) {
      let candidateFd;

      try {
        candidateFd = fs.openSync(LOCK_FILE, 'wx');
        fs.writeFileSync(candidateFd, JSON.stringify({
          pid: process.pid,
          createdAt: new Date().toISOString()
        }));
        fs.fsyncSync(candidateFd);
        lockFd = candidateFd;
        candidateFd = undefined;
      } catch (error) {
        if (candidateFd !== undefined) {
          try { fs.closeSync(candidateFd); } catch {}
          try { fs.unlinkSync(LOCK_FILE); } catch {}
        }

        if (error.code !== 'EEXIST') throw error;

        try {
          const lock = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
          const age = Date.now() - new Date(lock.createdAt).getTime();
          let processAlive = true;

          if (Number.isInteger(lock.pid)) {
            try {
              process.kill(lock.pid, 0);
            } catch (processError) {
              if (processError.code === 'ESRCH') processAlive = false;
            }
          }

          if (!processAlive && Number.isFinite(age) && age > 60000) {
            fs.unlinkSync(LOCK_FILE);
            continue;
          }
        } catch (lockError) {
          if (lockError.code === 'ENOENT') continue;
        }

        if (Date.now() - startedAt > 15000) {
          const timeout = new Error('Timed out waiting for metadata staging file lock.');
          timeout.code = 'STAGING_LOCK_TIMEOUT';
          throw timeout;
        }

        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
      }
    }

    try {
      return operation();
    } finally {
      try {
        fs.closeSync(lockFd);
      } finally {
        try {
          fs.unlinkSync(LOCK_FILE);
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
        }
      }
    }
  }

  loadStagingRecords() {
    this._ensureStagingDirectory();

    let parsed;
    try {
      const data = fs.readFileSync(STAGING_FILE, 'utf8');
      parsed = JSON.parse(data);
    } catch (error) {
      const wrapped = new Error(
        `Metadata staging ledger cannot be read safely: ${error.message}. File preserved for investigation.`
      );
      wrapped.code = 'STAGING_LEDGER_CORRUPT';
      throw wrapped;
    }

    if (!Array.isArray(parsed)) {
      const error = new Error('Metadata staging ledger must contain a JSON array. File preserved.');
      error.code = 'STAGING_LEDGER_INVALID_SHAPE';
      throw error;
    }

    return parsed;
  }

  _saveStagingRecordsUnlocked(records) {
    if (!Array.isArray(records)) {
      throw new TypeError('Staging records must be an array.');
    }

    const tempFile = `${STAGING_FILE}.${process.pid}.${Date.now()}.tmp`;
    let fd;

    try {
      fd = fs.openSync(tempFile, 'wx');
      fs.writeFileSync(fd, JSON.stringify(records, null, 2), 'utf8');
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      fd = undefined;

      fs.renameSync(tempFile, STAGING_FILE);

      // Best-effort directory flush. Some Windows filesystems do not support it.
      try {
        const dirFd = fs.openSync(STAGING_DIR, 'r');
        try {
          fs.fsyncSync(dirFd);
        } finally {
          fs.closeSync(dirFd);
        }
      } catch {
        // File contents were already fsynced; directory flush is platform-dependent.
      }
    } catch (error) {
      if (fd !== undefined) {
        try { fs.closeSync(fd); } catch {}
      }
      try { fs.unlinkSync(tempFile); } catch {}
      throw error;
    }
  }

  saveStagingRecords(records) {
    this._ensureStagingDirectory();
    return this._withFileLock(() => this._saveStagingRecordsUnlocked(records));
  }

  stageMetadata(extractionResult) {
    this._ensureStagingDirectory();

    return this._withFileLock(() => {
      const records = this.loadStagingRecords();

      const existingIndex = records.findIndex(
        r => r.schemeCode === extractionResult.schemeCode &&
          (r.documentSha256 === extractionResult.sha256 || r.sha256 === extractionResult.sha256)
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
        stagingRecord.reviewStatus = 'QUARANTINED_DUPLICATE';
        stagingRecord.reviewNotes =
          `Identical document SHA-256 already staged in ${records[existingIndex].id}`;
      }

      records.push(stagingRecord);
      this._saveStagingRecordsUnlocked(records);
      return stagingRecord;
    });
  }

  updateStagingRecord(id, updater) {
    if (typeof updater !== 'function') {
      throw new TypeError('Staging record updater must be a function.');
    }

    this._ensureStagingDirectory();

    return this._withFileLock(() => {
      const records = this.loadStagingRecords();
      const record = records.find(r => r.id === id);

      if (!record) {
        const error = new Error(`Staging record ${id} not found.`);
        error.code = 'STAGING_RECORD_NOT_FOUND';
        throw error;
      }

      updater(record);
      this._saveStagingRecordsUnlocked(records);
      return record;
    });
  }

  getRecordsByScheme(schemeCode) {
    return this.loadStagingRecords().filter(r => r.schemeCode === schemeCode);
  }

  reviewRecord(id, decision, reviewer, notes = '') {
    this._ensureStagingDirectory();

    return this._withFileLock(() => {
      const records = this.loadStagingRecords();
      const record = records.find(r => r.id === id);

      if (!record) {
        throw new Error(`Staging record ${id} not found.`);
      }

      if (!['APPROVED', 'REJECTED', 'HOLD', 'QUARANTINED'].includes(decision)) {
        throw new Error(`Invalid decision: ${decision}. Must be APPROVED, REJECTED, HOLD, or QUARANTINED.`);
      }

      record.reviewStatus = decision;
      record.reviewedBy = reviewer;
      record.reviewedAt = new Date().toISOString();
      record.reviewNotes = notes;

      this._saveStagingRecordsUnlocked(records);
      return record;
    });
  }
}
