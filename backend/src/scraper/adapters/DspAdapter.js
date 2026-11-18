// DSP Asset Managers AMC Adapter
import path from 'path';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class DspAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'dsp-mf',
      amcName: 'DSP Asset Managers Private Limited',
      portalUrl: 'https://www.dspim.com',
      disclosureUrl: 'https://www.dspim.com/mandatory-disclosures/portfolio-disclosures',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '12_dsp_statutory_debt_2026_10.xlsx',
      defaultReportingDate: '2026-10-31',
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
        const titleCell = rows[0].find((c) => String(c).trim().length > 3) || rows[0][0] || sheetName;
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

    function cleanName(n) {
      return (n || '')
        .replace(/^DSP\s+/i, '')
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

    for (const scheme of dbSchemes) {
      const cleanDb = cleanName(scheme.schemeName);
      let matchedSheet = null;

      for (const [sheetName, rawTitle] of titleMap.entries()) {
        const cleanTitle = cleanName(rawTitle);
        if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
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
        reason: `Scheme code ${schemeCode} does not belong to AMC ${this.amcName}`,
        config: null,
        filePath: null,
      };
    }

    const titleMap = this.loadSheetTitles();
    function cleanName(n) {
      return (n || '')
        .replace(/^DSP\s+/i, '')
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

    const cleanDb = cleanName(fund.schemeName);
    let matchedSheet = null;
    for (const [sheetName, rawTitle] of titleMap.entries()) {
      const cleanTitle = cleanName(rawTitle);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        matchedSheet = sheetName;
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
