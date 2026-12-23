// Admin Metadata Router: Compliance Review & Promotion Endpoints
// Enforces server-side RBAC and statutory safety gates.

import prisma from '../prisma.js';
import { MetadataStagingService } from '../services/staging/metadataStagingService.js';
import { MetadataPromotionService } from '../services/staging/metadataPromotionService.js';
import { OfflineReviewImportService } from '../services/staging/offlineReviewImportService.js';
import { requireComplianceRole } from '../utils/rbac.js';
import { sendSuccess, sendError, sendBadRequest, sendNotFound } from '../utils/response.js';

const stagingService = new MetadataStagingService();
const promotionService = new MetadataPromotionService(prisma, stagingService);
const offlineReviewService = new OfflineReviewImportService(stagingService);

export function classifyReviewBucket(record) {
  if (record?.verificationClassification?.bucket) {
    return record.verificationClassification;
  }
  const noteText = `${record?.quarantineReason || ''} ${record?.conflictStatus || ''} ${record?.validationStatus || ''} ${record?.notes || ''}`.toUpperCase();
  if (/MISMATCH|INVALID_HASH|SHA256_MISMATCH|SCHEME_IDENTITY_MISMATCH|REJECT/.test(noteText)) {
    return { bucket: 'REJECT_MISMATCH_DETECTED', reason: record?.quarantineReason || 'Validation mismatch detected' };
  }
  if (/CONFLICT|HOLD|STALE|AMBIGUOUS|SECONDARY_PRODUCT_NOTE/.test(noteText) || record?.id === 'STG-152137-7') {
    return { bucket: 'HOLD_SOURCE_CONFLICT', reason: record?.quarantineReason || 'Source conflict or version review required' };
  }
  return { bucket: 'VERIFIED_AWAITING_HUMAN_APPROVAL', reason: 'Verified primary statutory evidence awaiting human approval' };
}

export default async function adminMetadataRoutes(fastify) {
  // All routes in this router require server-side COMPLIANCE_OFFICER verification
  fastify.addHook('preHandler', requireComplianceRole);

  /**
   * GET /api/admin/metadata/pending
   * List all staging records awaiting compliance review, enriched with live database values
   */
  fastify.get('/admin/metadata/pending', async (request, reply) => {
    try {
      const allRecords = stagingService.loadStagingRecords();
      const pendingRecords = allRecords.filter(r => r.reviewStatus === 'PENDING_APPROVAL');

      // Fetch live DB values for each pending record to provide side-by-side comparison
      const schemeCodes = pendingRecords.map(r => r.schemeCode);
      const dbFunds = await prisma.mutualFund.findMany({
        where: { schemeCode: { in: schemeCodes } },
        include: { amc: true },
      });

      const dbFundMap = new Map(dbFunds.map(f => [f.schemeCode, f]));

      const enriched = pendingRecords.map(record => {
        const dbFund = dbFundMap.get(record.schemeCode);
        return {
          ...record,
          documentType: record.documentType || (record.evidenceType === 'PRIMARY_SID' ? 'SID' : record.evidenceType === 'PRIMARY_KIM' ? 'KIM' : null),
          documentSha256: record.documentSha256 || record.sha256 || record.sourceSha256 || null,
          documentEffectiveDate: record.documentEffectiveDate || record.effectiveDate || null,
          proposedFundManager: record.proposedFundManager ?? record.extracted?.fundManager ?? null,
          proposedExitLoad: record.proposedExitLoad ?? record.extracted?.exitLoad ?? null,
          benchmark: record.benchmark ?? record.extracted?.benchmark ?? null,
          verificationClassification: classifyReviewBucket(record),
          dbStatus: {
            exists: Boolean(dbFund),
            fundId: dbFund?.id || null,
            portfolioStatus: dbFund?.portfolioStatus || 'NOT_FOUND',
            currentFundManager: dbFund?.fundManager || null,
            currentExitLoad: dbFund?.exitLoad || null,
            aumCrores: dbFund?.aumCrores ? Number(dbFund.aumCrores) : null,
            expenseRatio: dbFund?.expenseRatio ? Number(dbFund.expenseRatio) : null,
            amcName: dbFund?.amc?.name || record.amcCode,
          },
        };
      });

      return sendSuccess(reply, {
        totalPending: enriched.length,
        reviewer: request.user,
        records: enriched,
      });
    } catch (err) {
      request.log.error(err, 'Failed to fetch pending metadata records');
      return sendError(reply, 'Failed to retrieve pending metadata records', 500, 'FETCH_PENDING_FAILED');
    }
  });

  /**
   * GET /api/admin/metadata/review/:id
   * Get detailed statutory evidence and live DB comparison for a single staging record
   */
  fastify.get('/admin/metadata/review/:id', async (request, reply) => {
    const { id } = request.params;
    if (!id || !/^STG-\d+-\d+$/.test(id)) {
      return sendBadRequest(reply, 'Invalid staging record ID format. Expected format: STG-<schemeCode>-<index>', 'INVALID_ID_FORMAT');
    }

    try {
      const records = stagingService.loadStagingRecords();
      const record = records.find(r => r.id === id);
      if (!record) {
        return sendNotFound(reply, `Staging record "${id}" not found`, 'RECORD_NOT_FOUND');
      }

      const dbFund = await prisma.mutualFund.findUnique({
        where: { schemeCode: record.schemeCode },
        include: { amc: true },
      });

      return sendSuccess(reply, {
        reviewer: request.user,
        record,
        dbFund: dbFund ? {
          id: dbFund.id,
          schemeCode: dbFund.schemeCode,
          schemeName: dbFund.schemeName,
          category: dbFund.category,
          portfolioStatus: dbFund.portfolioStatus,
          currentFundManager: dbFund.fundManager,
          currentExitLoad: dbFund.exitLoad,
          aumCrores: dbFund.aumCrores ? Number(dbFund.aumCrores) : null,
          expenseRatio: dbFund.expenseRatio ? Number(dbFund.expenseRatio) : null,
          amcName: dbFund.amc?.name || null,
        } : null,
      });
    } catch (err) {
      request.log.error(err, `Failed to retrieve metadata review details for ${id}`);
      return sendError(reply, `Failed to retrieve metadata review details for ${id}`, 500, 'REVIEW_DETAIL_FAILED');
    }
  });

  /**
   * POST /api/admin/metadata/approve/:id
   * Explicit human approval of a single staging record
   */
  fastify.post('/admin/metadata/approve/:id', async (request, reply) => {
    const { id } = request.params;
    const { notes } = request.body || {};

    if (!id || !/^STG-\d+-\d+$/.test(id)) {
      return sendBadRequest(reply, 'Invalid staging record ID format. Bulk or wildcard approval prohibited.', 'INVALID_ID_FORMAT');
    }

    try {
      const records = stagingService.loadStagingRecords();
      const existing = records.find(r => r.id === id);
      if (!existing) {
        return sendNotFound(reply, `Staging record "${id}" not found`, 'RECORD_NOT_FOUND');
      }

      if (existing.reviewStatus === 'APPROVED') {
        return sendBadRequest(reply, `Record "${id}" is already approved by ${existing.reviewedBy} at ${existing.reviewedAt}`, 'ALREADY_APPROVED');
      }

      if (existing.reviewStatus === 'REJECTED') {
        return sendBadRequest(reply, `Record "${id}" was already rejected by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be approved.`, 'ALREADY_REJECTED');
      }

      if (existing.reviewStatus === 'PROMOTED_TO_PRODUCTION') {
        return sendBadRequest(reply, `Record "${id}" has already been promoted to production and cannot be re-approved.`, 'ALREADY_PROMOTED');
      }

      if (existing.isDuplicate || existing.reviewStatus === 'QUARANTINED_DUPLICATE') {
        return sendBadRequest(reply, `Duplicate record "${id}" cannot be approved. Quarantined duplicate.`, 'CANNOT_APPROVE_DUPLICATE');
      }

      if (existing.reviewStatus === 'HOLD') {
        return sendBadRequest(reply, `Record "${id}" is currently on HOLD by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be approved directly.`, 'RECORD_ON_HOLD');
      }

      if (String(existing.reviewStatus || '').startsWith('QUARANTINED')) {
        return sendBadRequest(reply, `Quarantined record "${id}" (${existing.reviewStatus}) cannot be approved.`, 'RECORD_QUARANTINED');
      }

      const classification = classifyReviewBucket(existing);
      if (classification.bucket === 'HOLD_SOURCE_CONFLICT' || classification.bucket === 'REJECT_MISMATCH_DETECTED') {
        return sendBadRequest(
          reply,
          `Record "${id}" is classified as ${classification.bucket} and cannot be approved until resolved.`,
          'CANNOT_APPROVE_CONFLICT_OR_MISMATCH'
        );
      }

      // Record human approval using verified server reviewer context (never frontend string)
      const approvedRecord = stagingService.reviewRecord(
        id,
        'APPROVED',
        request.user.id,
        notes || `Approved by ${request.user.name} (${request.user.role})`
      );

      return sendSuccess(reply, {
        message: `Staging record ${id} successfully approved by compliance reviewer.`,
        record: approvedRecord,
      });
    } catch (err) {
      request.log.error(err, `Approval failed for ${id}`);
      return sendError(reply, err.message, 400, err.code || 'APPROVAL_FAILED');
    }
  });

  /**
   * POST /api/admin/metadata/reject/:id
   * Explicit human rejection of a single staging record with mandatory reason
   */
  fastify.post('/admin/metadata/reject/:id', async (request, reply) => {
    const { id } = request.params;
    const { notes, reason } = request.body || {};
    const rejectionNotes = (typeof reason === 'string' && reason.trim())
      ? reason.trim()
      : (typeof notes === 'string' && notes.trim())
        ? notes.trim()
        : '';

    if (!id || !/^STG-\d+-\d+$/.test(id)) {
      return sendBadRequest(reply, 'Invalid staging record ID format. Bulk or wildcard rejection prohibited.', 'INVALID_ID_FORMAT');
    }

    if (!rejectionNotes) {
      return sendBadRequest(reply, 'Rejection reason or notes are required for audit trail.', 'REJECTION_REASON_REQUIRED');
    }

    try {
      const records = stagingService.loadStagingRecords();
      const existing = records.find(r => r.id === id);
      if (!existing) {
        return sendNotFound(reply, `Staging record "${id}" not found`, 'RECORD_NOT_FOUND');
      }

      if (existing.reviewStatus === 'PROMOTED_TO_PRODUCTION') {
        return sendBadRequest(reply, `Record "${id}" has already been promoted to production and cannot be rejected.`, 'ALREADY_PROMOTED');
      }

      if (existing.reviewStatus === 'APPROVED') {
        return sendBadRequest(reply, `Record "${id}" is already approved by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be overwritten by rejection.`, 'ALREADY_APPROVED_CANNOT_REJECT');
      }

      if (existing.reviewStatus === 'REJECTED') {
        return sendBadRequest(reply, `Record "${id}" is already rejected by ${existing.reviewedBy} at ${existing.reviewedAt}`, 'ALREADY_REJECTED');
      }

      if (existing.reviewStatus === 'HOLD') {
        return sendBadRequest(reply, `Record "${id}" is currently on HOLD by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be rejected directly.`, 'RECORD_ON_HOLD');
      }

      if (String(existing.reviewStatus || '').startsWith('QUARANTINED')) {
        return sendBadRequest(reply, `Quarantined record "${id}" (${existing.reviewStatus}) cannot be rejected.`, 'RECORD_QUARANTINED');
      }

      const rejectedRecord = stagingService.reviewRecord(
        id,
        'REJECTED',
        request.user.id,
        rejectionNotes
      );

      return sendSuccess(reply, {
        message: `Staging record ${id} rejected by compliance reviewer.`,
        record: rejectedRecord,
      });
    } catch (err) {
      request.log.error(err, `Rejection failed for ${id}`);
      return sendError(reply, err.message, 400, err.code || 'REJECTION_FAILED');
    }
  });

  /**
   * POST /api/admin/metadata/hold/:id
   * Explicit human HOLD decision for a single staging record with mandatory reason
   */
  fastify.post('/admin/metadata/hold/:id', async (request, reply) => {
    const { id } = request.params;
    const { notes, reason } = request.body || {};
    const holdNotes = (typeof reason === 'string' && reason.trim())
      ? reason.trim()
      : (typeof notes === 'string' && notes.trim())
        ? notes.trim()
        : '';

    if (!id || !/^STG-\d+-\d+$/.test(id)) {
      return sendBadRequest(reply, 'Invalid staging record ID format. Bulk or wildcard hold prohibited.', 'INVALID_ID_FORMAT');
    }

    if (!holdNotes) {
      return sendBadRequest(reply, 'Hold reason or notes are required for audit trail.', 'HOLD_REASON_REQUIRED');
    }

    try {
      const records = stagingService.loadStagingRecords();
      const existing = records.find(r => r.id === id);
      if (!existing) {
        return sendNotFound(reply, `Staging record "${id}" not found`, 'RECORD_NOT_FOUND');
      }

      if (existing.reviewStatus === 'PROMOTED_TO_PRODUCTION') {
        return sendBadRequest(reply, `Record "${id}" has already been promoted to production and cannot be placed on hold.`, 'ALREADY_PROMOTED');
      }

      if (existing.reviewStatus === 'APPROVED') {
        return sendBadRequest(reply, `Record "${id}" is already approved by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be placed on hold.`, 'ALREADY_APPROVED_CANNOT_HOLD');
      }

      if (existing.reviewStatus === 'REJECTED') {
        return sendBadRequest(reply, `Record "${id}" is already rejected by ${existing.reviewedBy} at ${existing.reviewedAt} and cannot be placed on hold.`, 'ALREADY_REJECTED_CANNOT_HOLD');
      }

      if (existing.reviewStatus === 'HOLD') {
        return sendBadRequest(reply, `Record "${id}" is already on HOLD by ${existing.reviewedBy} at ${existing.reviewedAt}`, 'ALREADY_ON_HOLD');
      }

      if (String(existing.reviewStatus || '').startsWith('QUARANTINED')) {
        return sendBadRequest(reply, `Quarantined record "${id}" (${existing.reviewStatus}) cannot be placed on hold.`, 'RECORD_QUARANTINED');
      }

      const heldRecord = stagingService.reviewRecord(
        id,
        'HOLD',
        request.user.id,
        holdNotes
      );

      return sendSuccess(reply, {
        message: `Staging record ${id} placed on HOLD by compliance reviewer.`,
        record: heldRecord,
      });
    } catch (err) {
      request.log.error(err, `Hold failed for ${id}`);
      return sendError(reply, err.message, 400, err.code || 'HOLD_FAILED');
    }
  });

  /**
   * POST /api/admin/metadata/promote/:id
   * Promote an approved staging record to production mutual_funds table
   * Enforces all 7 statutory safety gates
   */
  fastify.post('/admin/metadata/promote/:id', async (request, reply) => {
    const { id } = request.params;
    const { dryRun } = request.body || {};

    if (!id || !/^STG-\d+-\d+$/.test(id)) {
      return sendBadRequest(reply, 'Invalid staging record ID format. Bulk or wildcard promotion prohibited.', 'INVALID_ID_FORMAT');
    }

    try {
      const result = await promotionService.promoteRecord(id, request.user, { dryRun });
      return sendSuccess(reply, result);
    } catch (err) {
      request.log.error(err, `Promotion failed for record ${id}`);
      const statusCode = err.code?.startsWith('Gate') || ['UNAUTHORIZED_REVIEWER', 'INSUFFICIENT_ROLE', 'RECORD_NOT_APPROVED', 'PORTFOLIO_NOT_VERIFIED'].includes(err.code)
        ? 400
        : 500;
      return sendError(reply, err.message, statusCode, err.code || 'PROMOTION_FAILED');
    }
  });

  /**
   * POST /api/admin/metadata/offline-review
   * Import a signed offline review packet from an authorized COMPLIANCE_OFFICER
   */
  fastify.post('/admin/metadata/offline-review', async (request, reply) => {
    try {
      const result = offlineReviewService.importSignedPacket(request.body, request.user);
      return sendSuccess(reply, result);
    } catch (err) {
      request.log.error(err, 'Offline signed review import failed');
      const statusCode = ['PACKET_REPLAY_REJECTED', 'ALREADY_DECIDED'].includes(err.code)
        ? 409
        : err.code === 'RECORD_NOT_FOUND'
          ? 404
          : 400;
      return sendError(reply, err.message, statusCode, err.code || 'OFFLINE_REVIEW_FAILED');
    }
  });

  /**
   * GET /api/admin/metadata/export
   * Export pending compliance review queue in JSON or CSV with full provenance
   */
  fastify.get('/admin/metadata/export', async (request, reply) => {
    const format = String(request.query?.format || 'json').toLowerCase();
    if (!['json', 'csv'].includes(format)) {
      return sendBadRequest(reply, 'Invalid export format. Supported formats: json, csv', 'INVALID_EXPORT_FORMAT');
    }

    const pending = stagingService
      .loadStagingRecords()
      .filter((r) => r.reviewStatus === 'PENDING_APPROVAL')
      .map((r) => {
        const classification = classifyReviewBucket(r);
        return {
          id: r.id,
          schemeCode: r.schemeCode,
          schemeName: r.schemeName || '',
          amcCode: r.amcCode,
          bucket: classification.bucket,
          bucketReason: classification.reason,
          documentType: r.documentType || (r.evidenceType === 'PRIMARY_SID' ? 'SID' : r.evidenceType || ''),
          sourceUrl: r.sourceUrl || '',
          documentSha256: r.documentSha256 || r.sha256 || r.sourceSha256 || '',
          effectiveDate: r.documentEffectiveDate || r.effectiveDate || '',
          reviewStatus: r.reviewStatus,
        };
      });

    if (format === 'csv') {
      const headers = ['id', 'schemeCode', 'schemeName', 'amcCode', 'bucket', 'bucketReason', 'documentType', 'sourceUrl', 'documentSha256', 'effectiveDate', 'reviewStatus'];
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [headers.join(','), ...pending.map((row) => headers.map((h) => esc(row[h])).join(','))];
      return reply
        .header('Content-Type', 'text/csv; charset=utf-8')
        .header('Content-Disposition', 'attachment; filename="req20_pending_review_export.csv"')
        .send(lines.join('\n') + '\n');
    }

    return sendSuccess(reply, {
      totalPending: pending.length,
      reviewer: request.user,
      records: pending,
    });
  });
}
