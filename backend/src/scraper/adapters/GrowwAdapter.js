// Groww Asset Management AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class GrowwAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'groww-mf',
      amcName: 'Groww Asset Management Limited',
      portalUrl: 'https://groww.in/mutual-funds/amc',
      disclosureUrl: 'https://growwmf.in/statutory-disclosures',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '78_groww_monthly_portfolio_2024_09.xlsx',
      defaultReportingDate: '2026-09-30',
    });
    this._sheetTitleMap = null;
  }

  loadSheetTitles() {
    if (this._sheetTitleMap) return this._sheetTitleMap;
    const filePath = this.getWorkbookPath();
    if (!filePath) return new Map();

    const wb = xlsx.readFile(filePath);
    const map = new Map(); // sheetName -> schemeTitle
    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
      if (rows.length > 0 && rows[0]) {
        const titleCell = rows[0].find((c) => String(c).trim().length > 3) || rows[0][1] || rows[0][0];
        if (titleCell) {
          map.set(sheetName, String(titleCell).trim());
        }
      }
    }
    this._sheetTitleMap = map;
    return map;
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const titleMap = this.loadSheetTitles();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const schemeNameClean = scheme.schemeName
        .replace(/^Groww\s+/i, '')
        .replace(/\s*-\s*Direct.*$/i, '')
        .replace(/\s*-\s*Regular.*$/i, '')
        .replace(/\s*-\s*Growth.*$/i, '')
        .replace(/\s*-\s*IDCW.*$/i, '')
        .replace(/\s*-\s*Dividend.*$/i, '')
        .replace(/\s*-\s*Payout.*$/i, '')
        .replace(/\s*-\s*Reinvestment.*$/i, '')
        .replace(/\s*Plan.*$/i, '')
        .trim();

      let matchedSheet = null;
      for (const [sheetName, rawTitle] of titleMap.entries()) {
        const titleClean = rawTitle
          .replace(/^[A-Z0-9]+[-_ ]/i, '')
          .replace(/^Groww\s+/i, '')
          .split('(')[0]
          .trim();
        if (
          titleClean.toLowerCase() === schemeNameClean.toLowerCase() ||
          schemeNameClean.toLowerCase().includes(titleClean.toLowerCase()) ||
          titleClean.toLowerCase().includes(schemeNameClean.toLowerCase())
        ) {
          matchedSheet = sheetName;
          break;
        }
      }

      if (matchedSheet) {
        resolved.push({
          scheme,
          sheetName: matchedSheet,
          fileName: this.primaryFileName,
          reportingDate: this.defaultReportingDate,
          sourceUrl: this.disclosureUrl,
        });
      }
    }

    return resolved;
  }

  async resolveScheme(schemeCode, prisma) {
    const code = String(schemeCode).trim();
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: code },
      include: { amc: true },
    });

    if (!fund || fund.amc.code !== this.amcCode) {
      return {
        status: 'NO_SOURCE',
        reason: `Scheme code ${code} does not belong to Groww Mutual Fund.`,
        config: null,
        filePath: null,
      };
    }

    const discovered = await this.discoverSchemes(prisma);
    const match = discovered.find((d) => d.scheme.schemeCode === code);

    if (!match) {
      return {
        status: 'NO_SOURCE',
        reason: `No corresponding statutory worksheet found in ${this.primaryFileName} for Groww scheme "${fund.schemeName}" (${code}).`,
        config: null,
        filePath: null,
      };
    }

    const filePath = this.getWorkbookPath();
    return {
      status: 'VERIFIED_SOURCE_AVAILABLE',
      reason: null,
      config: {
        schemeCode: code,
        schemeName: fund.schemeName,
        amcCode: this.amcCode,
        amcName: this.amcName,
        officialUrl: this.disclosureUrl,
        fileName: this.primaryFileName,
        sheetName: match.sheetName,
        defaultPortfolioMonth: this.defaultReportingDate,
        format: this.format,
      },
      filePath,
    };
  }
}
