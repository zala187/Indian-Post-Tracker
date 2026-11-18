// Base AMC Adapter Interface
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';
import { fileURLToPath } from 'url';
import { parseDisclosureWorkbook } from '../excelParser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DISCLOSURES_DIR = path.resolve(__dirname, '../../../data/verified-disclosures');

export class BaseAmcAdapter {
  constructor({
    amcCode,
    amcName,
    portalUrl,
    disclosureUrl,
    format = 'xlsx',
    status = 'ACTIVE_DISCLOSURE',
    primaryFileName = null,
    defaultReportingDate = '2026-09-30',
  }) {
    this.amcCode = amcCode;
    this.amcName = amcName;
    this.portalUrl = portalUrl;
    this.disclosureUrl = disclosureUrl;
    this.format = format;
    this.status = status;
    this.primaryFileName = primaryFileName;
    this.defaultReportingDate = defaultReportingDate;
    this._cachedWorkbooks = new Map();
  }

  getDisclosuresDir() {
    return DISCLOSURES_DIR;
  }

  hasLocalWorkbook() {
    if (!this.primaryFileName) return false;
    const filePath = path.join(this.getDisclosuresDir(), this.primaryFileName);
    return fs.existsSync(filePath);
  }

  getWorkbookPath(fileName = null) {
    const targetFile = fileName || this.primaryFileName;
    if (!targetFile) return null;
    return path.join(this.getDisclosuresDir(), targetFile);
  }

  getLoadedWorkbook(fileName = null) {
    const targetFile = fileName || this.primaryFileName;
    if (!targetFile) return null;
    if (this._cachedWorkbooks.has(targetFile)) {
      return this._cachedWorkbooks.get(targetFile);
    }
    const filePath = this.getWorkbookPath(targetFile);
    if (!fs.existsSync(filePath)) return null;
    const wb = xlsx.readFile(filePath);
    this._cachedWorkbooks.set(targetFile, wb);
    return wb;
  }

  /**
   * Discovers schemes eligible for statutory monthly portfolio ingestion.
   * By default, queries DB for active Direct Plan Growth schemes for this AMC.
   * If options.allPlans is true, queries all schemes for this AMC across all plans/options.
   */
  async discoverSchemes(prisma, options = {}) {
    if (!prisma) return [];

    const where = { amc: { code: this.amcCode } };
    if (!options.allPlans) {
      where.planType = { contains: 'Direct', mode: 'insensitive' };
      where.optionType = { contains: 'Growth', mode: 'insensitive' };
    }

    const dbSchemes = await prisma.mutualFund.findMany({
      where,
      select: {
        id: true,
        schemeCode: true,
        schemeName: true,
        isin: true,
        category: true,
        planType: true,
        optionType: true,
        portfolioStatus: true,
        aumCrores: true,
        expenseRatio: true,
      },
    });

    return dbSchemes;
  }

  /**
   * Resolves the exact disclosure source for a given schemeCode.
   * Returns: { status, reason, config, filePath }
   */
  async resolveScheme(schemeCode, prisma) {
    if (!this.hasLocalWorkbook()) {
      return {
        status: 'NO_DATA',
        reason: `Statutory disclosure workbook for AMC ${this.amcName} is not yet available on disk at ${this.primaryFileName || 'unspecified'}. Portal: ${this.disclosureUrl}`,
        config: null,
        filePath: null,
      };
    }

    const filePath = this.getWorkbookPath();
    return {
      status: 'VERIFIED_SOURCE_AVAILABLE',
      reason: null,
      config: {
        amcCode: this.amcCode,
        amcName: this.amcName,
        officialUrl: this.disclosureUrl,
        fileName: this.primaryFileName,
        defaultPortfolioMonth: this.defaultReportingDate,
        format: this.format,
      },
      filePath,
    };
  }

  /**
   * Parses holdings and metadata from a disclosure workbook sheet.
   */
  parsePortfolio(filePathOrWb, options = {}) {
    let source = filePathOrWb;
    if (!source || typeof source === 'string') {
      const cached = this.getLoadedWorkbook(options.fileName || this.primaryFileName);
      if (cached) source = cached;
    }
    return parseDisclosureWorkbook(source, {
      defaultPortfolioMonth: options.defaultPortfolioMonth || this.defaultReportingDate,
      sheetName: options.sheetName,
      benchmark: options.benchmark,
      expenseRatio: options.expenseRatio,
    });
  }

  /**
   * Validates parsed portfolio holdings for weight consistency and ISIN correctness.
   */
  validateHoldings(holdings, options = {}) {
    if (!holdings || holdings.length === 0) {
      return {
        valid: false,
        reason: 'Workbook worksheet contained zero parseable holdings rows.',
      };
    }

    let totalWeight = 0;
    let validIsinCount = 0;

    for (const h of holdings) {
      if (h.percentageOfNav !== null && !isNaN(h.percentageOfNav)) {
        totalWeight += h.percentageOfNav;
      }
      const isValidIsin = /^[A-Z]{2}[A-Z0-9]{9}\d$/i.test(h.isin) || h.isin.startsWith('SYN-');
      if (isValidIsin) {
        validIsinCount++;
      }
    }

    // Tolerance check: for fully disclosed portfolios, sum is typically between 99.0% and 101.5%
    const minWeightTolerance = options.minWeightTolerance || 99.0;
    const maxWeightTolerance = options.maxWeightTolerance || 101.5;

    if (totalWeight < minWeightTolerance || totalWeight > maxWeightTolerance) {
      // In some arbitrage funds with gross derivative exposure, total weight may be between 100% and 350%, but NEVER negative or < 99.0%
      const isArbitrage = options.category && /arbitrage/i.test(options.category);
      if (!(isArbitrage && totalWeight >= minWeightTolerance && totalWeight <= 350.0)) {
        return {
          valid: false,
          reason: `Holding weights sum to ${totalWeight.toFixed(2)}%, which deviates from the 99.0%-101.5% statutory tolerance. Incomplete source disclosure.`,
          totalWeight,
        };
      }
    }

    if (validIsinCount === 0) {
      return {
        valid: false,
        reason: 'Zero valid statutory or synthetic ISINs identified in worksheet.',
      };
    }

    return {
      valid: true,
      totalWeight,
      holdingsCount: holdings.length,
      validIsinCount,
    };
  }
}
