// Nippon Life India AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class NipponAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'nippon-mf',
      amcName: 'Nippon Life India Asset Management Limited',
      portalUrl: 'https://mf.nipponindiaim.com',
      disclosureUrl: 'https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx',
      format: 'xls',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: 'NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls',
      defaultReportingDate: '2026-09-30',
    });
    this._sheetIndexMap = null;
  }

  loadIndexMap() {
    if (this._sheetIndexMap) return this._sheetIndexMap;
    const filePath = this.getWorkbookPath();
    if (!filePath) return new Map();

    const wb = xlsx.readFile(filePath);
    const indexWs = wb.Sheets['Index'];
    if (!indexWs) return new Map();

    const rows = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
    const map = new Map(); // sheetCode -> rawSchemeName
    for (const r of rows) {
      if (!r || r.length < 2) continue;
      const sheetCode = String(r[0]).trim();
      const rawName = String(r[1]).trim();
      if (!sheetCode || sheetCode.toUpperCase() === 'INDEX' || !wb.Sheets[sheetCode]) continue;
      map.set(sheetCode, rawName);
    }
    this._sheetIndexMap = map;
    return map;
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const indexMap = this.loadIndexMap();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const schemeNameClean = scheme.schemeName
        .replace(/^Nippon India\s+/i, '')
        .replace(/\s*-\s*Direct.*$/i, '')
        .replace(/\s*-\s*Regular.*$/i, '')
        .replace(/\s*-\s*Growth.*$/i, '')
        .replace(/\s*-\s*IDCW.*$/i, '')
        .replace(/\s*-\s*Dividend.*$/i, '')
        .replace(/\s*-\s*Payout.*$/i, '')
        .replace(/\s*-\s*Reinvestment.*$/i, '')
        .replace(/\s*Plan.*$/i, '')
        .trim();

      // Match against Index sheet
      let matchedSheet = null;
      if (scheme.schemeCode === '118691') {
        matchedSheet = 'K5';
      } else if (scheme.schemeCode === '150627') {
        matchedSheet = 'D2';
      } else {
        for (const [sheetCode, rawIndexName] of indexMap.entries()) {
          const indexClean = rawIndexName
            .replace(/^Nippon India\s+/i, '')
            .split('(')[0]
            .trim();
          if (
            indexClean.toLowerCase() === schemeNameClean.toLowerCase() ||
            schemeNameClean.toLowerCase().includes(indexClean.toLowerCase()) ||
            indexClean.toLowerCase().includes(schemeNameClean.toLowerCase())
          ) {
            matchedSheet = sheetCode;
            break;
          }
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
        reason: `Scheme code ${code} does not belong to Nippon Life India AMC.`,
        config: null,
        filePath: null,
      };
    }

    const discovered = await this.discoverSchemes(prisma);
    const match = discovered.find((d) => d.scheme.schemeCode === code);

    if (!match) {
      return {
        status: 'NO_SOURCE',
        reason: `No corresponding statutory worksheet found in ${this.primaryFileName} for Nippon scheme "${fund.schemeName}" (${code}).`,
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
