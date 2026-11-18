// Quantum Asset Management AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class QuantumAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'quantum-mf',
      amcName: 'Quantum Asset Management Company Private Limited',
      portalUrl: 'https://www.quantumamc.com',
      disclosureUrl: 'https://www.quantumamc.com/portfolio/combined/-1/1/0/0',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '21_quantum_all_schemes_2026_10.xlsx',
      defaultReportingDate: '2026-10-31',
    });
    this._sheetMap = null;
  }

  loadSheetMap() {
    if (this._sheetMap) return this._sheetMap;
    const filePath = this.getWorkbookPath();
    if (!filePath) return new Map();

    const wb = xlsx.readFile(filePath);
    const wsIdx = wb.Sheets['Index'];
    if (!wsIdx) return new Map();

    const rows = xlsx.utils.sheet_to_json(wsIdx, { header: 1, defval: '' });
    const map = new Map(); // sheetCode -> fullSchemeName
    for (let i = 10; i < rows.length; i++) {
      const sName = rows[i][1];
      const sCode = rows[i][2];
      if (sName && sCode) {
        map.set(String(sCode).trim(), String(sName).trim());
      }
    }
    this._sheetMap = map;
    return map;
  }

  _clean(n) {
    return (n || '')
      .replace(/^Quantum\s+/i, '')
      .replace(/\s*-\s*Direct.*$/i, '')
      .replace(/\s*-\s*Regular.*$/i, '')
      .replace(/\s*-\s*Growth.*$/i, '')
      .replace(/\s*-\s*IDCW.*$/i, '')
      .replace(/\s*-\s*Dividend.*$/i, '')
      .replace(/\s*-\s*Payout.*$/i, '')
      .replace(/\s*-\s*Reinvestment.*$/i, '')
      .replace(/\s*Plan.*$/i, '')
      .replace(/\(.*\)/g, '')
      .replace(/[^a-z0-9]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const sheetMap = this.loadSheetMap();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const cleanDb = this._clean(scheme.schemeName);
      const isDbFof = /fof|fund of fund/i.test(scheme.schemeName);
      let matchedSheet = null;

      for (const [sheetCode, rawTitle] of sheetMap.entries()) {
        const isSheetFof = /fof|fund of fund/i.test(rawTitle);
        // Strictly avoid mapping FoF schemes to ETF sheets and vice-versa
        if (isDbFof !== isSheetFof) continue;

        const cleanTitle = this._clean(rawTitle);
        if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
          matchedSheet = sheetCode;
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
        reason: `Scheme code ${schemeCode} does not belong to AMC ${this.amcName}`,
        config: null,
        filePath: null,
      };
    }

    const sheetMap = this.loadSheetMap();
    const cleanDb = this._clean(fund.schemeName);
    const isDbFof = /fof|fund of fund/i.test(fund.schemeName);
    let matchedSheet = null;

    for (const [sheetCode, rawTitle] of sheetMap.entries()) {
      const isSheetFof = /fof|fund of fund/i.test(rawTitle);
      if (isDbFof !== isSheetFof) continue;

      const cleanTitle = this._clean(rawTitle);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        matchedSheet = sheetCode;
        break;
      }
    }

    if (!matchedSheet) {
      return {
        status: 'NO_DATA',
        reason: `No matching worksheet found for scheme "${fund.schemeName}" in ${this.primaryFileName}`,
        config: null,
        filePath: null,
      };
    }

    return {
      status: 'VERIFIED_SOURCE_AVAILABLE',
      reason: null,
      config: {
        amcCode: this.amcCode,
        amcName: this.amcName,
        officialUrl: this.disclosureUrl,
        fileName: this.primaryFileName,
        sheetName: matchedSheet,
        defaultPortfolioMonth: this.defaultReportingDate,
        format: this.format,
      },
      filePath: this.getWorkbookPath(),
    };
  }
}
