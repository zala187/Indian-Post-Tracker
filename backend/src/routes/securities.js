// Securities Router: Endpoints for Securities and Cross-Holding analysis
import { getSecurityByIsin, getSecurities } from '../services/securityService.js';
import { sendSuccess, sendPaginated, sendBadRequest, sendNotFound } from '../utils/response.js';

export default async function securitiesRoutes(fastify) {
  /**
   * GET /api/securities
   * Search and list securities with cross-holding statistics (filter by query, asset type, pagination)
   */
  fastify.get('/securities', async (request, reply) => {
    const {
      search,
      q,
      asset_type,
      limit,
      page,
      sort_by,
      sort_order,
    } = request.query || {};

    try {
      const result = await getSecurities({
        search: search || q || '',
        assetType: asset_type ? asset_type.toUpperCase() : null,
        limit,
        page,
        sortBy: sort_by || 'funds_count',
        sortOrder: sort_order || 'desc',
      });

      return sendPaginated(reply, result.securities, result.pagination);
    } catch (err) {
      request.log.error(err, 'Failed to retrieve securities list');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while retrieving securities list',
          code: 'FETCH_SECURITIES_FAILED',
        },
      });
    }
  });

  /**
   * GET /api/securities/:isin
   * Security master details and all mutual funds holding this security (Reverse ownership lookup)
   */
  fastify.get('/securities/:isin', async (request, reply) => {
    const { isin } = request.params;

    if (!isin || !isin.trim()) {
      return sendBadRequest(reply, "URL parameter 'isin' is required");
    }

    const sanitizedIsin = isin.trim().toUpperCase();

    // Validate ISIN format (alphanumeric, max 50 chars, allows hyphens for synthetic ISINs)
    if (!/^[A-Z0-9\-]{3,50}$/.test(sanitizedIsin)) {
      return sendBadRequest(reply, `Invalid ISIN identifier format: '${isin}'`, 'INVALID_ISIN_FORMAT');
    }

    try {
      const result = await getSecurityByIsin(sanitizedIsin);

      if (!result) {
        return sendNotFound(
          reply,
          `Security with ISIN '${sanitizedIsin}' was not found in database`,
          'SECURITY_NOT_FOUND'
        );
      }

      return sendSuccess(reply, result);
    } catch (err) {
      request.log.error(err, `Failed to retrieve security with ISIN: ${isin}`);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while retrieving security details and fund holdings',
          code: 'FETCH_SECURITY_FAILED',
        },
      });
    }
  });
}
