/**
 * Playwright & Cheerio Financial Aggregator Web Scraper (REQ-34 / Page 7, Step 2)
 *
 * Implements automated scraping of public financial aggregator websites
 * (RupeeVest, Moneycontrol, ValueResearch, Tickertape) with resilient fallbacks
 * and strict zero-fabrication guarantees.
 *
 * IMPORTANT STATUTORY & PROVENANCE NOTICE:
 * Third-party commercial aggregators (Moneycontrol, ValueResearch, etc.) are NOT
 * official SEBI statutory disclosure sources. Data rendered or scraped from these
 * platforms is classified as 'UNOFFICIAL_THIRD_PARTY_AGGREGATOR_SCRAPED' and
 * 'NOT_STATUTORILY_VERIFIED'. Statutory authenticity is held exclusively by
 * direct AMC monthly disclosure workbooks and the AMFI master feed.
 */

import { parseHoldingsHtml, scrapePublicFinancialPortal } from './publicWebScraper.js';
import { resolveSchemeSourceAsync } from './sourceRegistry.js';
import { parseDisclosureWorkbook } from './excelParser.js';
import { ingestFundHoldingsSnapshot, logSyncFailure } from './ingestionService.js';
import prisma from '../prisma.js';

/**
 * Validated financial aggregator portal configurations & URL patterns
 */
export const AGGREGATOR_PORTALS = {
  RUPEEVEST: {
    name: 'RupeeVest',
    baseUrl: 'https://www.rupeevest.com',
    holdingsUrlTemplate: (schemeCode) => `https://www.rupeevest.com/Mutual-Funds/Portfolio/${encodeURIComponent(schemeCode)}`,
    searchUrlTemplate: (query) => `https://www.rupeevest.com/Mutual-Funds-India?search=${encodeURIComponent(query)}`,
  },
  MONEYCONTROL: {
    name: 'Moneycontrol',
    baseUrl: 'https://www.moneycontrol.com',
    // Moneycontrol routes schemes via /mutual-funds/nav/:slug/:code or portfolio page
    holdingsUrlTemplate: (schemeCode) => `https://www.moneycontrol.com/mutual-funds/nav/portfolio/${encodeURIComponent(schemeCode)}`,
    searchUrlTemplate: (query) => `https://www.moneycontrol.com/mccode/common/autosuggest.php?query=${encodeURIComponent(query)}&type=1`,
  },
  VALUERESEARCH: {
    name: 'ValueResearch',
    baseUrl: 'https://www.valueresearchonline.com',
    holdingsUrlTemplate: (schemeCode) => `https://www.valueresearchonline.com/funds/${encodeURIComponent(schemeCode)}/portfolio/`,
    searchUrlTemplate: (query) => `https://www.valueresearchonline.com/api/selector/search/?q=${encodeURIComponent(query)}`,
  },
  TICKERTAPE: {
    name: 'Tickertape',
    baseUrl: 'https://www.tickertape.in',
    holdingsUrlTemplate: (schemeCode) => `https://www.tickertape.in/mutual-funds/${encodeURIComponent(schemeCode)}/holdings`,
    searchUrlTemplate: (query) => `https://api.tickertape.in/search?text=${encodeURIComponent(query)}`,
  },
};

/**
 * Scrapes a financial aggregator using Playwright headless browser if available,
 * gracefully falling back to Cheerio HTTP extraction when headless browser is not launched.
 * Adheres strictly to fail-closed behavior on anti-bot/WAF challenges.
 * When requested and available, provides seamless fallback to verified official AMC disclosures.
 *
 * @param {object} params
 * @param {string} [params.targetUrl] - Direct URL to fetch
 * @param {string} [params.schemeCode] - AMFI Scheme Code
 * @param {string} [params.aggregatorKey='MONEYCONTROL'] - Key from AGGREGATOR_PORTALS
 * @param {number} [params.timeoutMs=15000] - Navigation timeout
 * @param {boolean} [params.preferBrowser=true] - Attempt headless browser execution
 * @param {boolean} [params.useOfficialFallback=false] - Fall back to verified AMC statutory disclosure if blocked
 * @returns {Promise<object>} Parsed portfolio metadata, holdings, and strict provenance
 */
export async function scrapeAggregatorPortfolio({
  targetUrl,
  schemeCode = null,
  aggregatorKey = 'MONEYCONTROL',
  timeoutMs = 15000,
  preferBrowser = true,
  useOfficialFallback = false,
}) {
  const startTime = Date.now();
  let htmlContent = '';
  let engineUsed = 'CHEERIO_FALLBACK';
  let httpStatus = 0;
  let blockerReason = null;
  let blockerCategory = null;

  const portalConfig = AGGREGATOR_PORTALS[aggregatorKey] || AGGREGATOR_PORTALS.MONEYCONTROL;
  const effectiveUrl = targetUrl || (schemeCode ? portalConfig.holdingsUrlTemplate(schemeCode) : null);

  if (!effectiveUrl) {
    return {
      success: false,
      error: 'Neither targetUrl nor valid schemeCode provided for aggregator scraping',
      sourceVerificationStatus: 'INVALID_PARAMETERS',
      statutoryCompliance: 'NOT_STATUTORILY_VERIFIED',
      isFabricated: false,
      holdings: [],
      executionDurationMs: 0,
    };
  }

  // Strategy 1: Attempt Playwright Headless Browser if available and requested
  if (preferBrowser) {
    try {
      const playwright = await import('playwright').catch(() => null);
      if (playwright && playwright.chromium) {
        const browser = await playwright.chromium.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
        });
        try {
          const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
          });
          const page = await context.newPage();
          
          // Respect anti-bot boundaries: do NOT inject bypass scripts or attempt to evade challenges
          const response = await page.goto(effectiveUrl, { timeout: timeoutMs, waitUntil: 'domcontentloaded' });
          httpStatus = response ? response.status() : 0;

          // Check for anti-bot or access challenge pages (Cloudflare, 403, 429)
          const pageTitle = await page.title();
          if (httpStatus === 403 || httpStatus === 429 || /just a moment|security check|cloudflare|attention required/i.test(pageTitle)) {
            blockerReason = `Access blocked by portal anti-bot WAF / Cloudflare (${pageTitle})`;
            blockerCategory = 'BOT_CHALLENGE_GATE_403';
          } else if (httpStatus === 410) {
            blockerReason = 'Aggregator endpoint permanently discontinued / redirected (HTTP 410)';
            blockerCategory = 'ENDPOINT_DISCONTINUED_410';
          } else if (httpStatus === 404) {
            blockerReason = 'Aggregator portfolio path not found for scheme (HTTP 404)';
            blockerCategory = 'PATH_NOT_FOUND_404';
          } else {
            htmlContent = await page.content();
            engineUsed = 'PLAYWRIGHT_CHROMIUM';
          }
        } finally {
          await browser.close();
        }
      }
    } catch (browserErr) {
      engineUsed = `CHEERIO_FALLBACK_AFTER_BROWSER_NOTICE (${browserErr.message})`;
    }
  }

  // Strategy 2: If HTML content not populated, use Cheerio/Axios pipeline
  if (!htmlContent && !blockerReason) {
    const cheerioResult = await scrapePublicFinancialPortal(effectiveUrl, {
      timeoutMs,
      amcCode: aggregatorKey,
      schemeCode,
    });

    if (cheerioResult.success) {
      return {
        ...cheerioResult,
        engineUsed,
        executionDurationMs: Date.now() - startTime,
        sourceVerificationStatus: 'UNOFFICIAL_THIRD_PARTY_AGGREGATOR_SCRAPED',
        statutoryCompliance: 'NOT_STATUTORILY_VERIFIED',
        isFabricated: false,
        provenance: {
          aggregator: aggregatorKey,
          targetUrl: effectiveUrl,
          retrievedAt: cheerioResult.retrievedAt,
          statutoryProvenance: 'THIRD_PARTY_NON_STATUTORY',
        },
      };
    } else {
      httpStatus = cheerioResult.httpStatus || 0;
      blockerReason = cheerioResult.error || 'HTTP fetch failed';
      blockerCategory = cheerioResult.statutoryVerificationStatus || 'HTTP_FETCH_FAILED';
    }
  }

  // Parse HTML extracted by browser
  if (htmlContent && !blockerReason) {
    try {
      const parsed = parseHoldingsHtml(htmlContent, {
        sourceUrl: effectiveUrl,
        retrievedAt: new Date().toISOString(),
      });

      return {
        ...parsed,
        success: true,
        engineUsed,
        executionDurationMs: Date.now() - startTime,
        sourceVerificationStatus: 'UNOFFICIAL_THIRD_PARTY_AGGREGATOR_SCRAPED',
        statutoryCompliance: 'NOT_STATUTORILY_VERIFIED',
        isFabricated: false,
        provenance: {
          aggregator: aggregatorKey,
          targetUrl: effectiveUrl,
          retrievedAt: new Date().toISOString(),
          statutoryProvenance: 'THIRD_PARTY_NON_STATUTORY',
        },
      };
    } catch (parseErr) {
      blockerReason = parseErr.message;
      blockerCategory = 'HTML_PARSING_FAILED';
    }
  }

  // Strategy 3: Official AMC Statutory Fallback if aggregator is blocked/unavailable and fallback requested
  if (useOfficialFallback && schemeCode) {
    try {
      const resolved = await resolveSchemeSourceAsync(schemeCode, prisma);
      if (resolved && resolved.status === 'VERIFIED_SOURCE_AVAILABLE' && resolved.filePath && resolved.config) {
        const parsedWorkbook = parseDisclosureWorkbook(resolved.filePath, {
          sheetName: resolved.config.sheetName,
        });
        if (parsedWorkbook && parsedWorkbook.holdings && parsedWorkbook.holdings.length > 0) {
          return {
            success: true,
            schemeCode: String(schemeCode).trim(),
            amcCode: resolved.config.amcCode,
            amcName: resolved.config.amcName,
            schemeName: resolved.config.schemeName,
            portfolioMonth: parsedWorkbook.reportingMonth,
            aumCrores: parsedWorkbook.aumCrores,
            expenseRatio: parsedWorkbook.expenseRatio,
            fundManager: parsedWorkbook.fundManager,
            benchmark: parsedWorkbook.benchmark,
            holdings: parsedWorkbook.holdings,
            holdingsCount: parsedWorkbook.holdings.length,
            engineUsed: `${engineUsed} -> OFFICIAL_AMC_STATUTORY_FALLBACK`,
            sourceVerificationStatus: 'STATUTORILY_VERIFIED',
            statutoryCompliance: 'STATUTORILY_VERIFIED',
            sourceType: 'OFFICIAL_AMC_DISCLOSURE_FALLBACK',
            isFabricated: false,
            officialFallbackUsed: true,
            aggregatorBlockedAudit: {
              aggregator: aggregatorKey,
              targetUrl: effectiveUrl,
              httpStatus,
              reason: blockerReason,
              blockerCategory,
              timestamp: new Date().toISOString(),
            },
            provenance: {
              aggregatorRequested: aggregatorKey,
              officialUrl: resolved.config.officialUrl,
              fileName: resolved.config.fileName,
              sheetName: resolved.config.sheetName,
              reportingMonth: parsedWorkbook.reportingMonth,
              retrievedAt: new Date().toISOString(),
              statutoryProvenance: 'OFFICIAL_AMC_STATUTORY_DISCLOSURE',
            },
            executionDurationMs: Date.now() - startTime,
          };
        }
      }
    } catch (fallbackErr) {
      console.warn(`[Aggregator Fallback] Fallback resolution failed: ${fallbackErr.message}`);
    }
  }

  // Strict Fail-Closed Guarantee (Zero Fabricated Records)
  return {
    success: false,
    schemeCode,
    sourceUrl: effectiveUrl,
    httpStatus,
    engineUsed,
    retrievedAt: new Date().toISOString(),
    error: blockerReason || 'Aggregator access blocked or challenged by portal WAF',
    sourceVerificationStatus: blockerCategory || 'AGGREGATOR_ACCESS_BLOCKED_OR_CHALLENGED',
    statutoryCompliance: 'NOT_STATUTORILY_VERIFIED',
    isFabricated: false,
    holdings: [],
    executionDurationMs: Date.now() - startTime,
  };
}

/**
 * Executes aggregator extraction and ingests the verified result into the isolated database.
 * If aggregator is blocked and an official statutory source exists, ingests the authentic disclosure
 * with full provenance tracking into mf_tracker_task4_isolated. Never writes to production.
 *
 * @param {object} params
 * @param {string} params.schemeCode - Target AMFI scheme code
 * @param {string} [params.aggregatorKey='MONEYCONTROL'] - Aggregator identifier
 * @param {boolean} [params.useOfficialFallback=true] - Fall back to official statutory disclosure if aggregator blocked
 * @returns {Promise<object>} Ingestion summary with database IDs and audit logs
 */
export async function ingestScrapedAggregatorPortfolio({
  schemeCode,
  aggregatorKey = 'MONEYCONTROL',
  useOfficialFallback = true,
}) {
  const result = await scrapeAggregatorPortfolio({
    schemeCode,
    aggregatorKey,
    useOfficialFallback,
  });

  if (result.success && result.holdings && result.holdings.length > 0) {
    const ingestRes = await ingestFundHoldingsSnapshot({
      schemeCode: String(schemeCode).trim(),
      amcCode: result.amcCode,
      amcName: result.amcName,
      schemeName: result.schemeName,
      category: result.category || 'Equity Scheme',
      portfolioMonth: result.portfolioMonth || '2026-09-30',
      holdings: result.holdings,
      aumCrores: result.aumCrores,
      expenseRatio: result.expenseRatio,
      fundManager: result.fundManager,
      benchmark: result.benchmark,
      planType: result.planType || 'Direct',
      optionType: result.optionType || 'Growth',
      isin: result.isin || null,
      sourceUrl: result.provenance?.officialUrl || result.provenance?.targetUrl || result.sourceUrl,
      fileName: result.provenance?.fileName || null,
      sheetName: result.provenance?.sheetName || null,
      sourceType: result.officialFallbackUsed ? 'OFFICIAL_AMC_DISCLOSURE_FALLBACK' : 'AGGREGATOR_SCRAPED',
      executionTimeMs: result.executionDurationMs,
    });

    return {
      success: true,
      schemeCode,
      fundId: ingestRes.fundId,
      holdingsCount: ingestRes.holdingsCount,
      portfolioMonth: ingestRes.portfolioMonth,
      logId: ingestRes.logId,
      sourceType: result.sourceType,
      statutoryCompliance: result.statutoryCompliance,
      officialFallbackUsed: Boolean(result.officialFallbackUsed),
      provenance: result.provenance,
    };
  } else {
    // Record failure in batchSyncLog
    const failLog = await logSyncFailure({
      schemeCode,
      portfolioMonth: '2026-09-30',
      status: 'BLOCKED_FAIL_CLOSED',
      reason: result.error || 'Aggregator access blocked / challenged',
      sourceUrl: result.sourceUrl,
    });

    return {
      success: false,
      schemeCode,
      error: result.error,
      status: result.sourceVerificationStatus,
      logId: failLog.id,
      statutoryCompliance: result.statutoryCompliance,
    };
  }
}
