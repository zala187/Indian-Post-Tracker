// Baroda BNP Paribas AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class BarodaAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'baroda-bnp-paribas-mf',
      amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
      portalUrl: 'https://www.barodabnpparibasmf.com',
      disclosureUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures',
      format: 'xls',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '69_baroda_bnpparibas_2024_09.xls',
      canonicalReportingIdentity: '69_baroda_bnpparibas_2026_09.xls',
      sha256: '831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2',
      defaultReportingDate: '2026-09-30',
      companionPdfUrl: 'https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf',
      sourceOriginClassification: 'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED',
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
      if (!r || r.length < 3) continue;
      const sheetCode = String(r[1]).trim();
      const rawName = String(r[2]).trim();
      if (!sheetCode || sheetCode.toUpperCase() === 'SHORT NAME' || !wb.Sheets[sheetCode]) continue;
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
        .replace(/^Baroda BNP Paribas\s+/i, '')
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
          .replace(/^Baroda BNP Paribas\s+/i, '')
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
        reason: `Scheme code ${code} does not belong to Baroda BNP Paribas AMC.`,
        config: null,
        filePath: null,
      };
    }

    const discovered = await this.discoverSchemes(prisma);
    const match = discovered.find((d) => d.scheme.schemeCode === code);

    if (!match) {
      return {
        status: 'NO_SOURCE',
        reason: `No corresponding statutory worksheet found in ${this.primaryFileName} for Baroda scheme "${fund.schemeName}" (${code}).`,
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
