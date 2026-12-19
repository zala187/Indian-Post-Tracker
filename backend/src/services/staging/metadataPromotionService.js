// Metadata Promotion Service
// Manages safe, human-controlled promotion of staged factsheet metadata into production mutual_funds table.
// Strictly enforces 7 statutory safety gates before any production write.

import { COMPLIANCE_ROLES } from '../../utils/rbac.js';

export class MetadataPromotionService {
  /**
   * @param {import('@prisma/client').PrismaClient} prisma
   * @param {import('./metadataStagingService.js').MetadataStagingService} stagingService
   */
  constructor(prisma, stagingService) {
    this.prisma = prisma;
    this.stagingService = stagingService;
  }

  /**
   * Promotes an approved staging record to production mutual_funds table.
   * Enforces all 7 statutory safety gates.
   *
   * @param {string} stagingId - Exact staging record ID (e.g. "STG-119421-1")
   * @param {object} reviewerContext - Verified server-side reviewer context
   * @param {object} [opts] - Options { dryRun: boolean }
   * @returns {Promise<object>} Promotion execution result
   */
  async promoteRecord(stagingId, reviewerContext, opts = {}) {
    const isDryRun = Boolean(opts.dryRun);

    // =========================================================================
    // GATE 3: Exact Staging Record ID Validation (No Wildcard or Bulk)
    // =========================================================================
    if (!stagingId || typeof stagingId !== 'string') {
      const err = new Error('Gate 3 Violation: Staging record ID must be an explicit string.');
      err.code = 'INVALID_STAGING_ID';
      throw err;
    }

    const trimmedId = stagingId.trim();
    if (!/^STG-\d+-\d+$/.test(trimmedId)) {
      const err = new Error(`Gate 3 Violation: Invalid staging record ID format "${trimmedId}". Wildcard and bulk promotion are strictly prohibited.`);
      err.code = 'BULK_OR_WILDCARD_PROHIBITED';
      throw err;
    }

    // =========================================================================
    // GATE 2: Authenticated Reviewer with Server-Side RBAC Verification
    // =========================================================================
    if (!reviewerContext || reviewerContext.verified !== true) {
      const err = new Error('Gate 2 Violation: Reviewer identity is not verified through server-side RBAC. Anonymous promotion rejected.');
      err.code = 'UNAUTHORIZED_REVIEWER';
      throw err;
    }

    const allowedRoles = [COMPLIANCE_ROLES.COMPLIANCE_OFFICER, COMPLIANCE_ROLES.ADMIN];
    if (!reviewerContext.role || !allowedRoles.includes(reviewerContext.role)) {
      const err = new Error(`Gate 2 Violation: Reviewer role "${reviewerContext.role}" is not authorized to promote metadata. Requires COMPLIANCE_OFFICER.`);
      err.code = 'INSUFFICIENT_ROLE';
      throw err;
    }

    if (!reviewerContext.id || reviewerContext.id.trim() === '') {
      const err = new Error('Gate 2 Violation: Reviewer ID cannot be null or empty.');
      err.code = 'MISSING_REVIEWER_ID';
      throw err;
    }

    // =========================================================================
    // GATE 1: Explicit Human Approval Check
    // =========================================================================
    const records = this.stagingService.loadStagingRecords();
    const record = records.find(r => r.id === trimmedId);

    if (!record) {
      const err = new Error(`Gate 1 Violation: Staging record "${trimmedId}" does not exist in staging ledger.`);
      err.code = 'RECORD_NOT_FOUND';
      throw err;
    }

    if (record.reviewStatus !== 'APPROVED' && record.reviewStatus !== 'PROMOTED_TO_PRODUCTION') {
      const err = new Error(`Gate 1 Violation: Staging record "${trimmedId}" is in status "${record.reviewStatus}". Promotion requires explicit "APPROVED" status.`);
      err.code = 'RECORD_NOT_APPROVED';
      throw err;
    }

    if (!record.reviewedBy) {
      const err = new Error(`Gate 1 Violation: Record "${trimmedId}" is missing human reviewer attribution.`);
      err.code = 'MISSING_REVIEWER_ATTRIBUTION';
      throw err;
    }

    // =========================================================================
    // Recover a previously committed promotion before mutable gates.
    let existingPromotionForRecovery = null;

    if (
      this.prisma.metadataAuditLog &&
      typeof this.prisma.metadataAuditLog.findFirst === 'function'
    ) {
      existingPromotionForRecovery =
        await this.prisma.metadataAuditLog.findFirst({
          where: {
            stagingRecordId: trimmedId,
            action: 'METADATA_PROMOTION'
          }
        });
    } else if (typeof this.prisma.$queryRawUnsafe === 'function') {
      const rows = await this.prisma.$queryRawUnsafe(
        `SELECT id, staging_record_id, scheme_code, timestamp,
                tx_ref, mutual_fund_id, source_sha256
         FROM metadata_audit_logs
         WHERE staging_record_id = $1 AND action = $2
         ORDER BY timestamp DESC LIMIT 1`,
        trimmedId,
        'METADATA_PROMOTION'
      );
      existingPromotionForRecovery = Array.isArray(rows) ? rows[0] : rows;
    }

    if (existingPromotionForRecovery && !isDryRun) {
      const auditSchemeCode =
        existingPromotionForRecovery.schemeCode ??
        existingPromotionForRecovery.scheme_code;

      const auditSourceHash =
        existingPromotionForRecovery.sourceSha256 ??
        existingPromotionForRecovery.source_sha256;

      if (auditSchemeCode !== record.schemeCode) {
        const err = new Error('Existing promotion audit scheme mismatch.');
        err.code = 'PROMOTION_RECOVERY_AUDIT_MISMATCH';
        throw err;
      }

      if (auditSourceHash && auditSourceHash !== record.documentSha256) {
        const err = new Error('Existing promotion audit source hash mismatch.');
        err.code = 'PROMOTION_RECOVERY_HASH_MISMATCH';
        throw err;
      }

      const existingFund = await this.prisma.mutualFund.findUnique({
        where: { schemeCode: record.schemeCode }
      });

      if (!existingFund) {
        const err = new Error(
          'Promotion audit exists, but production fund is missing. Manual recovery required.'
        );
        err.code = 'PROMOTION_RECOVERY_FUND_MISSING';
        throw err;
      }

      const recoveredAt =
        existingPromotionForRecovery.timestamp || new Date();

      const promotedRecord = this.stagingService.updateStagingRecord(
        trimmedId,
        currentRecord => {
          currentRecord.reviewStatus = 'PROMOTED_TO_PRODUCTION';
          currentRecord.promotedAt = new Date(recoveredAt).toISOString();
          currentRecord.promotedBy =
            currentRecord.promotedBy || reviewerContext.id;
        }
      );

      return {
        success: true,
        alreadyPromoted: true,
        dryRun: false,
        stagingId: trimmedId,
        schemeCode: promotedRecord.schemeCode,
        schemeName: promotedRecord.schemeName,
        fundId: existingFund.id,
        auditLogId: null,
        metadataAuditLogId: existingPromotionForRecovery.id || null,
        txRef: existingPromotionForRecovery.txRef ||
          existingPromotionForRecovery.tx_ref || null,
        promotedValues: {
          fundManager: existingFund.fundManager,
          exitLoad: existingFund.exitLoad
        },
        promotedAt: promotedRecord.promotedAt,
        promotedBy: promotedRecord.promotedBy
      };
    }
    // GATE 4: Active PORTFOLIO_VERIFIED Scheme and Matching Plan
    // =========================================================================
    const dbFund = await this.prisma.mutualFund.findUnique({
      where: { schemeCode: record.schemeCode },
      include: { amc: true },
    });

    if (!dbFund) {
      const err = new Error(`Gate 4 Violation: Target scheme code "${record.schemeCode}" not found in production database.`);
      err.code = 'SCHEME_NOT_FOUND';
      throw err;
    }

    if (dbFund.portfolioStatus !== 'PORTFOLIO_VERIFIED') {
      const err = new Error(`Gate 4 Violation: Scheme "${record.schemeCode}" portfolio status is "${dbFund.portfolioStatus}". Promotion permitted only for "PORTFOLIO_VERIFIED" schemes.`);
      err.code = 'PORTFOLIO_NOT_VERIFIED';
      throw err;
    }

    // =========================================================================
    // GATE 5: Valid Official Primary Source and Matching SHA-256
    // =========================================================================
    const validDocTypes = ['SID', 'KIM', 'Notice-cum-Addendum', 'KIM + Notice-cum-Addendum'];
    if (!validDocTypes.includes(record.documentType)) {
      const err = new Error(`Gate 5 Violation: Document type "${record.documentType}" is not an accepted statutory primary source. Secondary promotional collateral is prohibited.`);
      err.code = 'INVALID_DOCUMENT_TYPE';
      throw err;
    }

    if (!record.documentSha256 || record.documentSha256.length !== 64 || !/^[a-f0-9]{64}$/i.test(record.documentSha256)) {
      const err = new Error(`Gate 5 Violation: Staged document SHA-256 "${record.documentSha256}" is missing or invalid. Must be a 64-character hex string.`);
      err.code = 'INVALID_DOCUMENT_HASH';
      throw err;
    }

    if (!record.sourceUrl || !record.sourceUrl.startsWith('http')) {
      const err = new Error(`Gate 5 Violation: Source URL "${record.sourceUrl}" is missing or invalid.`);
      err.code = 'INVALID_SOURCE_URL';
      throw err;
    }

    // =========================================================================
    // GATE 6: Freshness, Addendum Precedence and Conflicting Metadata Checks
    // =========================================================================
    if (record.isDuplicate === true) {
      const err = new Error(`Gate 6 Violation: Record "${trimmedId}" is marked as a duplicate (duplicateRefId: ${record.duplicateRefId}).`);
      err.code = 'DUPLICATE_RECORD';
      throw err;
    }

    // Check if another record for this scheme has already been promoted with a newer effective date
    const promotedForSameScheme = records.filter(
      r => r.schemeCode === record.schemeCode && r.reviewStatus === 'PROMOTED_TO_PRODUCTION' && r.id !== trimmedId
    );

    for (const prevPromoted of promotedForSameScheme) {
      if (prevPromoted.documentEffectiveDate && record.documentEffectiveDate) {
        if (new Date(prevPromoted.documentEffectiveDate) > new Date(record.documentEffectiveDate)) {
          const err = new Error(`Gate 6 Violation: A newer addendum/document (${prevPromoted.id}, effDate: ${prevPromoted.documentEffectiveDate}) has already been promoted for scheme ${record.schemeCode}.`);
          err.code = 'OUTDATED_ADDENDUM';
          throw err;
        }
      }
    }

    // If dry run requested, return clean diff without executing database write
    if (isDryRun) {
      return {
        dryRun: true,
        stagingId: trimmedId,
        schemeCode: record.schemeCode,
        schemeName: record.schemeName,
        currentValues: {
          fundManager: dbFund.fundManager,
          exitLoad: dbFund.exitLoad,
        },
        proposedValues: {
          fundManager: record.proposedFundManager,
          exitLoad: record.proposedExitLoad,
        },
        gatesEvaluated: {
          gate1_explicitHumanApproval: 'PASS',
          gate2_authenticatedReviewer: 'PASS',
          gate3_exactStagingId: 'PASS',
          gate4_portfolioVerifiedScheme: 'PASS',
          gate5_validStatutorySourceHash: 'PASS',
          gate6_freshnessNoConflicts: 'PASS',
          gate7_atomicTransactionReadiness: 'READY',
          gate7_immutableAuditTrailReadiness: 'READY',
        },
        readyForPromotion: true,
        auditTrailTarget: 'metadata_audit_logs',
      };
    }

    // =========================================================================
    // GATE 7: Atomic Database Transaction with Dedicated Immutable Audit Record
    // =========================================================================
    const promotionResult = await this.prisma.$transaction(async (tx) => {
      // Serialize retries for this staging record in PostgreSQL.
      if (typeof tx.$queryRawUnsafe === 'function') {
        await tx.$queryRawUnsafe(
          'SELECT pg_advisory_xact_lock(hashtext($1))',
          `metadata-promotion:${trimmedId}`
        );
      }
    
      // Check the immutable audit ledger before updating production.
      let existingPromotion = null;
      if (tx.metadataAuditLog && typeof tx.metadataAuditLog.findFirst === 'function') {
        existingPromotion = await tx.metadataAuditLog.findFirst({
          where: { stagingRecordId: trimmedId, action: 'METADATA_PROMOTION' }
        });
      } else if (typeof tx.$queryRawUnsafe === 'function') {
        const rows = await tx.$queryRawUnsafe(
          `SELECT id, staging_record_id, scheme_code, reviewer_id, reviewer_role,
                  action, timestamp, tx_ref, mutual_fund_id
           FROM metadata_audit_logs
           WHERE staging_record_id = $1 AND action = $2
           ORDER BY timestamp DESC LIMIT 1`,
          trimmedId,
          'METADATA_PROMOTION'
        );
        existingPromotion = Array.isArray(rows) ? rows[0] : rows;
      }
    
      if (existingPromotion) {
        const auditSchemeCode =
          existingPromotion.schemeCode ?? existingPromotion.scheme_code;

        if (auditSchemeCode !== record.schemeCode) {
          const err = new Error('Existing promotion audit scheme mismatch.');
          err.code = 'PROMOTION_RECOVERY_AUDIT_MISMATCH';
          throw err;
        }

        const existingFund = await tx.mutualFund.findUnique({
          where: { schemeCode: record.schemeCode }
        });

        if (!existingFund) {
          const err = new Error('Promotion audit exists, but production fund is missing.');
          err.code = 'PROMOTION_RECOVERY_FUND_MISSING';
          throw err;
        }

        return {
          alreadyPromoted: true,
          updatedFund: existingFund,
          auditLog: null,
          metadataAuditLog: existingPromotion,
          txRef: existingPromotion.txRef || existingPromotion.tx_ref,
          promotedAt: existingPromotion.timestamp
        };
      }
          // 1. Update mutual_funds table
      const updatedFund = await tx.mutualFund.update({
        where: { schemeCode: record.schemeCode },
        data: {
          fundManager: record.proposedFundManager,
          exitLoad: record.proposedExitLoad,
        },
      });

      const now = new Date();
      const txRef = `TX-PROMOTE-${record.schemeCode}-${trimmedId}`;
      const oldValues = {
        fundManager: dbFund.fundManager,
        exitLoad: dbFund.exitLoad,
        benchmark: dbFund.benchmark,
      };
      const newValues = {
        fundManager: record.proposedFundManager,
        exitLoad: record.proposedExitLoad,
        benchmark: record.benchmark || dbFund.benchmark,
      };

      // 2. Insert into dedicated metadata_audit_logs table (append-only)
      let metadataAuditLog;
      if (tx.metadataAuditLog && typeof tx.metadataAuditLog.create === 'function') {
        metadataAuditLog = await tx.metadataAuditLog.create({
          data: {
            stagingRecordId: trimmedId,
            schemeCode: record.schemeCode,
            reviewerId: record.reviewedBy,
            reviewerRole: reviewerContext.role || 'COMPLIANCE_OFFICER',
            action: 'METADATA_PROMOTION',
            timestamp: now,
            sourceUrl: record.sourceUrl,
            sourceSha256: record.documentSha256,
            publicationDate: record.documentPublicationDate ? new Date(record.documentPublicationDate) : null,
            effectiveDate: record.documentEffectiveDate ? new Date(record.documentEffectiveDate) : null,
            oldValues,
            newValues,
            promotionResult: 'SUCCESS',
            txRef,
            mutualFundId: updatedFund.id,
          },
        });
      } else {
        const insertQuery = `
          INSERT INTO metadata_audit_logs (
            staging_record_id, scheme_code, reviewer_id, reviewer_role,
            action, timestamp, source_url, source_sha256,
            publication_date, effective_date, old_values, new_values,
            promotion_result, tx_ref, mutual_fund_id
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, $15
          ) RETURNING id, staging_record_id, scheme_code, reviewer_id, reviewer_role, action, timestamp, tx_ref;
        `;
        const res = await tx.$queryRawUnsafe(
          insertQuery,
          trimmedId,
          record.schemeCode,
          record.reviewedBy,
          reviewerContext.role || 'COMPLIANCE_OFFICER',
          'METADATA_PROMOTION',
          now,
          record.sourceUrl,
          record.documentSha256,
          record.documentPublicationDate ? new Date(record.documentPublicationDate) : null,
          record.documentEffectiveDate ? new Date(record.documentEffectiveDate) : null,
          JSON.stringify(oldValues),
          JSON.stringify(newValues),
          'SUCCESS',
          txRef,
          updatedFund.id
        );
        metadataAuditLog = Array.isArray(res) ? res[0] : res;
      }

      // 3. Insert immutable audit record into batch_sync_logs for backward compatibility
      let auditLog = null;
      if (tx.batchSyncLog && typeof tx.batchSyncLog.create === 'function') {
        auditLog = await tx.batchSyncLog.create({
          data: {
            mutualFundId: updatedFund.id,
            syncType: 'METADATA_PROMOTION',
            status: 'SUCCESS',
            recordsProcessed: 1,
            source: `${trimmedId} | SHA:${record.documentSha256.slice(0, 16)}`,
            errorMessage: JSON.stringify({
              event: 'METADATA_PROMOTION_AUDIT',
              stagingId: trimmedId,
              schemeCode: record.schemeCode,
              schemeName: record.schemeName,
              oldValues,
              newValues,
              reviewerId: record.reviewedBy,
              promotedBy: reviewerContext.id,
              promotedAt: now.toISOString(),
              documentSha256: record.documentSha256,
              sourceUrl: record.sourceUrl,
              managerPage: record.managerPageNumber,
              exitLoadPage: record.exitLoadPageNumber,
              metadataAuditLogId: metadataAuditLog?.id || null,
              txRef,
            }),
          },
        });
      }

      return { alreadyPromoted: false, updatedFund, auditLog, metadataAuditLog, txRef, promotedAt: now.toISOString() };
    });

    // Update staging record reviewStatus to PROMOTED_TO_PRODUCTION
    const promotedRecord = this.stagingService.updateStagingRecord(
      trimmedId,
      (currentRecord) => {
        currentRecord.reviewStatus = 'PROMOTED_TO_PRODUCTION';
        currentRecord.promotedAt = promotionResult.promotedAt
          ? new Date(promotionResult.promotedAt).toISOString()
          : (currentRecord.promotedAt || new Date().toISOString());
        currentRecord.promotedBy = currentRecord.promotedBy || reviewerContext.id;
      }
    );

    return {
      success: true,
      alreadyPromoted: Boolean(promotionResult.alreadyPromoted),
      dryRun: false,
      stagingId: trimmedId,
      schemeCode: promotedRecord.schemeCode,
      schemeName: promotedRecord.schemeName,
      fundId: promotionResult.updatedFund.id,
      auditLogId: promotionResult.auditLog?.id || null,
      metadataAuditLogId: promotionResult.metadataAuditLog?.id || null,
      txRef: promotionResult.txRef,
      promotedValues: {
        fundManager: promotionResult.updatedFund.fundManager,
        exitLoad: promotionResult.updatedFund.exitLoad,
      },
      promotedAt: promotedRecord.promotedAt,
      promotedBy: promotedRecord.promotedBy,
    };
  }
}



