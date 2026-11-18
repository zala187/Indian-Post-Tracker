// Sync Logs Router: Ingestion and Audit Trail Endpoints
import { listSyncLogs, getSyncSummary, retryFailedSync } from '../services/syncLogService.js';
import { sendBadRequest, sendSuccess } from '../utils/response.js';

export default async function syncLogsRoutes(fastify) {
  /**
   * GET /api/sync-logs/summary
   * Aggregated batch status summary for monthly sync disclosure dashboard
   */
  fastify.get('/sync-logs/summary', async (request, reply) => {
    try {
      const summary = await getSyncSummary();
      return sendSuccess(reply, summary);
    } catch (err) {
      request.log.error(err, 'Failed to retrieve sync summary');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while compiling sync summary',
          code: 'FETCH_SYNC_SUMMARY_FAILED',
        },
      });
    }
  });

  /**
   * POST /api/sync-logs/retry
   * Action to attempt retry of failed schemes
   */
  fastify.post('/sync-logs/retry', async (request, reply) => {
    try {
      const result = await retryFailedSync();
      // Returns 200 with honest status explaining why auto-retry is safely blocked
      return reply.code(200).send({
        success: true,
        data: result,
      });
    } catch (err) {
      request.log.error(err, 'Failed to execute sync retry assessment');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while evaluating sync retry',
          code: 'SYNC_RETRY_FAILED',
        },
      });
    }
  });

  /**
   * GET /api/sync-logs
   * Retrieve ingestion and monthly disclosure sync history
   */
  fastify.get('/sync-logs', async (request, reply) => {
    const { limit, status, fund_id } = request.query;

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 200) {
        return sendBadRequest(reply, "Query parameter 'limit' must be an integer between 1 and 200");
      }
    }

    if (fund_id !== undefined) {
      const parsedFundId = Number(fund_id);
      if (!Number.isInteger(parsedFundId) || parsedFundId < 1) {
        return sendBadRequest(reply, "Query parameter 'fund_id' must be a positive integer");
      }
    }

    try {
      const result = await listSyncLogs({ limit, status, fund_id });

      return reply.code(200).send({
        success: true,
        data: result.logs,
        total: result.total,
        limit: result.limit,
      });
    } catch (err) {
      request.log.error(err, 'Failed to retrieve sync logs');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while retrieving batch sync logs',
          code: 'FETCH_SYNC_LOGS_FAILED',
        },
      });
    }
  });
}
