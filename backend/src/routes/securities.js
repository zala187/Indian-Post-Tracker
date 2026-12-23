// Securities Router: Endpoints for Securities and Cross-Holding analysis
import { getSecurityByIsin, getSecurities } from '../services/securityService.js';
import { sendSuccess, sendPaginated, sendBadRequest, sendNotFound } from '../utils/response.js';

const ALLOWED_ASSET_TYPES = ['EQUITY', 'DEBT', 'CASH_EQUIVALENT', 'MUTUAL_FUND_UNIT'];
const ALLOWED_SORT_BY = ['funds_count', 'market_value', 'name', 'isin'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];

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

    if (page !== undefined) {
      const parsedPage = Number(page);
      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        return sendBadRequest(reply, "Query parameter 'page' must be a positive integer >= 1");
      }
    }
    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
        return sendBadRequest(reply, "Query parameter 'limit' must be an integer between 1 and 100");
      }
    }
    if (asset_type !== undefined) {
      if (typeof asset_type !== 'string' || !ALLOWED_ASSET_TYPES.includes(asset_type.trim().toUpperCase())) {
        return sendBadRequest(reply, `Invalid 'asset_type' parameter. Allowed values: ${ALLOWED_ASSET_TYPES.join(', ')}`);
      }
    }
    if (sort_by !== undefined && (typeof sort_by !== 'string' || !ALLOWED_SORT_BY.includes(sort_by.trim().toLowerCase()))) {
      return sendBadRequest(reply, `Invalid 'sort_by' parameter. Allowed values: ${ALLOWED_SORT_BY.join(', ')}`);
    }
    if (sort_order !== undefined && (typeof sort_order !== 'string' || !ALLOWED_SORT_ORDERS.includes(sort_order.trim().toLowerCase()))) {
      return sendBadRequest(reply, `Invalid 'sort_order' parameter. Allowed values: ${ALLOWED_SORT_ORDERS.join(', ')}`);
    }

    try {
      const result = await getSecurities({
        search: typeof search === 'string' ? search : typeof q === 'string' ? q : '',
        assetType: typeof asset_type === 'string' ? asset_type.trim().toUpperCase() : null,
        limit,
        page,
        sortBy: typeof sort_by === 'string' ? sort_by.trim().toLowerCase() : 'funds_count',
        sortOrder: typeof sort_order === 'string' ? sort_order.trim().toLowerCase() : 'desc',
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
