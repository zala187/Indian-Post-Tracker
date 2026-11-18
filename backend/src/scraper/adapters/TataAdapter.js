// Tata Asset Management AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class TataAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'tata-mf',
      amcName: 'Tata Asset Management Limited',
      portalUrl: 'https://www.tatamutualfund.com',
      disclosureUrl: 'https://www.tatamutualfund.com/downloads/portfolio',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '71_tata_all_schemes_2024_09.xlsx',
      defaultReportingDate: '2026-09-30',
    });
    this._sheetIndexMap = null;
    this._riskMeterMap = null;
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
      if (!r || r.length < 3) continue;
      const sheetCode = String(r[1]).trim();
      const rawName = String(r[2]).trim();
      if (!sheetCode || sheetCode === 'SCHEME CODE' || !wb.Sheets[sheetCode]) continue;
      map.set(sheetCode, rawName);
    }
    this._sheetIndexMap = map;
    return map;
  }

  loadRiskAndBenchmarkMap() {
    if (this._riskMeterMap) return this._riskMeterMap;
    const filePath = this.getWorkbookPath();
    if (!filePath) return new Map();

    const wb = xlsx.readFile(filePath);
    const riskWs = wb.Sheets['Tata Scheme Risk o Meter'];
    if (!riskWs) return new Map();

    const rows = xlsx.utils.sheet_to_json(riskWs, { header: 1 });
    const map = new Map(); // normalizedSchemeName -> { riskLevel, benchmark }
    for (const r of rows) {
      if (!r || r.length < 4) continue;
      const rawScheme = String(r[1]).trim();
      const riskLevel = String(r[2]).trim();
      const benchmark = String(r[3]).trim();
      if (rawScheme && rawScheme !== 'Scheme Name') {
        const cleanKey = rawScheme.replace(/^TATA\s+/i, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        map.set(cleanKey, { riskLevel, benchmark });
      }
    }
    this._riskMeterMap = map;
    return map;
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const indexMap = this.loadIndexMap();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const schemeNameClean = scheme.schemeName
        .replace(/^Tata\s+/i, '')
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
      for (const [sheetCode, rawName] of indexMap.entries()) {
        const indexClean = rawName
          .replace(/^TATA\s+/i, '')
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
        reason: `Scheme code ${code} does not belong to Tata Mutual Fund.`,
        config: null,
        filePath: null,
      };
    }

    const discovered = await this.discoverSchemes(prisma);
    const match = discovered.find((d) => d.scheme.schemeCode === code);

    if (!match) {
      return {
        status: 'NO_SOURCE',
        reason: `No corresponding statutory worksheet found in ${this.primaryFileName} for Tata scheme "${fund.schemeName}" (${code}).`,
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
