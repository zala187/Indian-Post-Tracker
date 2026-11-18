// Admin Metadata Router: Compliance Review & Promotion Endpoints
// Enforces server-side RBAC and statutory safety gates.

import prisma from '../prisma.js';
import { MetadataStagingService } from '../services/staging/metadataStagingService.js';
import { MetadataPromotionService } from '../services/staging/metadataPromotionService.js';
import { requireComplianceRole } from '../utils/rbac.js';
import { sendSuccess, sendError, sendBadRequest, sendNotFound } from '../utils/response.js';

const stagingService = new MetadataStagingService();
const promotionService = new MetadataPromotionService(prisma, stagingService);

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

      if (existing.reviewStatus === 'PROMOTED_TO_PRODUCTION') {
        return sendBadRequest(reply, `Record "${id}" has already been promoted to production and cannot be re-approved.`, 'ALREADY_PROMOTED');
      }

      if (existing.isDuplicate) {
        return sendBadRequest(reply, `Duplicate record "${id}" cannot be approved. Quarantined duplicate.`, 'CANNOT_APPROVE_DUPLICATE');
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
}
