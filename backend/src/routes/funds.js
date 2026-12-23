// Funds Router: Endpoints for Mutual Funds exploration
import prisma from '../prisma.js';
import { listFunds, getFundById } from '../services/fundService.js';
import { sendSuccess, sendPaginated, sendBadRequest, sendNotFound } from '../utils/response.js';

const ALLOWED_SORT_COLUMNS = ['family_aum', 'aum', 'expense_ratio', 'name', 'nav', 'code'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];

export default async function fundsRoutes(fastify) {
  /**
   * GET /api/amcs
   * List all registered Asset Management Companies
   */
  fastify.get('/amcs', async (request, reply) => {
    try {
      const amcs = await prisma.amc.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { mutualFunds: true } } },
      });
      return reply.code(200).send({
        success: true,
        data: amcs.map((a) => ({
          id: a.id,
          code: a.code,
          name: a.name,
          schemeCount: a._count.mutualFunds,
        })),
      });
    } catch (err) {
      request.log.error(err, 'Failed to list AMCs');
      return reply.code(500).send({
        success: false,
        error: { message: 'Failed to retrieve AMCs', code: 'FETCH_AMCS_FAILED' },
      });
    }
  });

  /**
   * GET /api/categories
   * Dynamic scheme counts by major category
   */
  fastify.get('/categories', async (request, reply) => {
    try {
      const [all, equity, debt, hybrid, fof] = await Promise.all([
        prisma.mutualFund.count(),
        prisma.mutualFund.count({ where: { category: { contains: 'Equity', mode: 'insensitive' } } }),
        prisma.mutualFund.count({ where: { category: { contains: 'Debt', mode: 'insensitive' } } }),
        prisma.mutualFund.count({ where: { category: { contains: 'Hybrid', mode: 'insensitive' } } }),
        prisma.mutualFund.count({
          where: {
            OR: [
              { category: { contains: 'Fund of Funds', mode: 'insensitive' } },
              { category: { contains: 'FoF', mode: 'insensitive' } },
              { isFoF: true },
            ],
          },
        }),
      ]);
      return reply.code(200).send({
        success: true,
        data: { all, equity, debt, hybrid, fof },
      });
    } catch (err) {
      request.log.error(err, 'Failed to count categories');
      return reply.code(500).send({
        success: false,
        error: { message: 'Failed to retrieve category counts', code: 'FETCH_CATEGORIES_FAILED' },
      });
    }
  });

  /**
   * GET /api/funds
   * List funds with search, filtering, sorting, and pagination
   */
  fastify.get('/funds', async (request, reply) => {
    const {
      search,
      amc,
      category,
      portfolio_status,
      min_aum,
      max_aum,
      min_expense_ratio,
      max_expense_ratio,
      sort_by,
      sort_order,
      page,
      limit,
    } = request.query;

    // Validate page & limit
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

    // Validate AUM filters
    let parsedMinAum;
    let parsedMaxAum;
    if (min_aum !== undefined) {
      parsedMinAum = Number(min_aum);
      if (isNaN(parsedMinAum) || parsedMinAum < 0) {
        return sendBadRequest(reply, "Query parameter 'min_aum' must be a non-negative number");
      }
    }
    if (max_aum !== undefined) {
      parsedMaxAum = Number(max_aum);
      if (isNaN(parsedMaxAum) || parsedMaxAum < 0) {
        return sendBadRequest(reply, "Query parameter 'max_aum' must be a non-negative number");
      }
    }
    if (parsedMinAum !== undefined && parsedMaxAum !== undefined && parsedMinAum > parsedMaxAum) {
      return sendBadRequest(reply, "'min_aum' cannot be greater than 'max_aum'");
    }

    // Validate Expense Ratio filters
    let parsedMinTER;
    let parsedMaxTER;
    if (min_expense_ratio !== undefined) {
      parsedMinTER = Number(min_expense_ratio);
      if (isNaN(parsedMinTER) || parsedMinTER < 0) {
        return sendBadRequest(reply, "Query parameter 'min_expense_ratio' must be a non-negative number");
      }
    }
    if (max_expense_ratio !== undefined) {
      parsedMaxTER = Number(max_expense_ratio);
      if (isNaN(parsedMaxTER) || parsedMaxTER < 0) {
        return sendBadRequest(reply, "Query parameter 'max_expense_ratio' must be a non-negative number");
      }
    }
    if (parsedMinTER !== undefined && parsedMaxTER !== undefined && parsedMinTER > parsedMaxTER) {
      return sendBadRequest(reply, "'min_expense_ratio' cannot be greater than 'max_expense_ratio'");
    }

    const ALLOWED_PORTFOLIO_STATUSES = ['PORTFOLIO_VERIFIED', 'PORTFOLIO_UNAVAILABLE', 'HISTORICAL_DISCLOSURE_ONLY'];
    if (portfolio_status !== undefined) {
      if (typeof portfolio_status !== 'string' || !ALLOWED_PORTFOLIO_STATUSES.includes(portfolio_status.trim().toUpperCase())) {
        return sendBadRequest(
          reply,
          `Invalid 'portfolio_status' parameter. Allowed values: ${ALLOWED_PORTFOLIO_STATUSES.join(', ')}`
        );
      }
    }

    // Validate sort parameters
    if (sort_by !== undefined && (typeof sort_by !== 'string' || !ALLOWED_SORT_COLUMNS.includes(sort_by.toLowerCase()))) {
      return sendBadRequest(
        reply,
        `Invalid 'sort_by' parameter. Allowed values: ${ALLOWED_SORT_COLUMNS.join(', ')}`
      );
    }

    if (sort_order !== undefined && (typeof sort_order !== 'string' || !ALLOWED_SORT_ORDERS.includes(sort_order.toLowerCase()))) {
      return sendBadRequest(
        reply,
        `Invalid 'sort_order' parameter. Allowed values: ${ALLOWED_SORT_ORDERS.join(', ')}`
      );
    }

    try {
      const result = await listFunds({
        search,
        amc,
        category,
        portfolio_status,
        min_aum: parsedMinAum,
        max_aum: parsedMaxAum,
        min_expense_ratio: parsedMinTER,
        max_expense_ratio: parsedMaxTER,
        sort_by,
        sort_order,
        page,
        limit,
      });

      return sendPaginated(reply, result.funds, result.pagination);
    } catch (err) {
      request.log.error(err, 'Failed to list mutual funds');
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while retrieving mutual funds',
          code: 'FETCH_FUNDS_FAILED',
        },
      });
    }
  });

  /**
   * GET /api/funds/:id
   * Complete metadata, holdings, and portfolio allocation for a specific mutual fund
   */
  fastify.get('/funds/:id', async (request, reply) => {
    const { id } = request.params;

    if (!id || !id.trim()) {
      return sendBadRequest(reply, 'Fund ID, AMFI scheme code, or ISIN parameter is required');
    }

    try {
      const result = await getFundById(id.trim());

      if (!result) {
        return sendNotFound(
          reply,
          `Mutual fund with identifier '${id}' was not found in database`,
          'FUND_NOT_FOUND'
        );
      }

      return sendSuccess(reply, result);
    } catch (err) {
      request.log.error(err, `Failed to retrieve mutual fund with ID: ${id}`);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'An error occurred while retrieving mutual fund details',
          code: 'FETCH_FUND_DETAIL_FAILED',
        },
      });
    }
  });
}
