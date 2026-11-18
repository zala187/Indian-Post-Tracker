// Zerodha CASE Fund House AMC Adapter
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class ZerodhaAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'zerodha-case-mf',
      amcName: 'Zerodha CASE Mutual Fund',
      portalUrl: 'https://www.zerodhacasefunds.com',
      disclosureUrl: 'https://www.zerodhacasefunds.com/resources/disclosures',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '49_zerodha_nifty50_2026_10.xlsx',
      defaultReportingDate: '2026-10-31',
    });
    this._fileCatalog = null;
  }

  loadFileCatalog() {
    if (this._fileCatalog) return this._fileCatalog;
    const dir = this.getDisclosuresDir();
    const files = fs.readdirSync(dir).filter((f) => f.startsWith('49_zerodha_') && f.endsWith('.xlsx'));
    const catalog = []; // { fileName, sheetName, title }

    for (const f of files) {
      const filePath = path.join(dir, f);
      const wb = xlsx.readFile(filePath);
      const sheetName = wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });

      let detectedTitle = '';
      for (let r = 0; r < Math.min(6, rows.length); r++) {
        const line = (rows[r] || []).join(' ');
        if (/STATEMENT OF (.*?) FOR/i.test(line)) {
          detectedTitle = line.match(/STATEMENT OF (.*?) FOR/i)[1].trim();
          break;
        }
        if (/STATEMENT OF (.*?) OCTOBER 2026/i.test(line)) {
          detectedTitle = line.match(/STATEMENT OF (.*?) OCTOBER 2026/i)[1].trim();
          break;
        }
      }
      if (!detectedTitle) {
        detectedTitle = f.replace(/^49_zerodha_/i, '').replace(/_2026_10\.xlsx$/i, '');
      }

      catalog.push({
        fileName: f,
        sheetName,
        title: detectedTitle,
      });
    }

    this._fileCatalog = catalog;
    return catalog;
  }

  _clean(n) {
    return (n || '')
      .replace(/^Zerodha\s*(CASE)?\s*/i, '')
      .replace(/\s*-\s*Direct.*$/i, '')
      .replace(/\s*-\s*Regular.*$/i, '')
      .replace(/\s*-\s*Growth.*$/i, '')
      .replace(/\s*-\s*IDCW.*$/i, '')
      .replace(/\s*Plan.*$/i, '')
      .replace(/\(.*\)/g, '')
      .replace(/[^a-z0-9]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const catalog = this.loadFileCatalog();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const cleanDb = this._clean(scheme.schemeName);
      const isDbFof = /fof|fund of fund/i.test(scheme.schemeName);
      const isDbElss = /elss/i.test(scheme.schemeName);
      const isDbEtf = /\betf\b/i.test(scheme.schemeName);
      let match = null;

      // 1. Try exact match first
      for (const item of catalog) {
        const isItemFof = /fof|fund of fund/i.test(item.title);
        const isItemElss = /elss/i.test(item.title);
        const isItemEtf = /\betf\b/i.test(item.title);
        if (isDbFof !== isItemFof || isDbElss !== isItemElss || isDbEtf !== isItemEtf) continue;

        const cleanTitle = this._clean(item.title);
        if (cleanDb === cleanTitle) {
          match = item;
          break;
        }
      }

      // 2. Try substring match if no exact match
      if (!match) {
        for (const item of catalog) {
          const isItemFof = /fof|fund of fund/i.test(item.title);
          const isItemElss = /elss/i.test(item.title);
          const isItemEtf = /\betf\b/i.test(item.title);
          if (isDbFof !== isItemFof || isDbElss !== isItemElss || isDbEtf !== isItemEtf) continue;

          const cleanTitle = this._clean(item.title);
          if (cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
            match = item;
            break;
          }
        }
      }

      if (match) {
        resolved.push({
          scheme,
          sheetName: match.sheetName,
          fileName: match.fileName,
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

    const catalog = this.loadFileCatalog();
    const cleanDb = this._clean(fund.schemeName);
    const isDbFof = /fof|fund of fund/i.test(fund.schemeName);
    const isDbElss = /elss/i.test(fund.schemeName);
    const isDbEtf = /\betf\b/i.test(fund.schemeName);
    let match = null;

    for (const item of catalog) {
      const isItemFof = /fof|fund of fund/i.test(item.title);
      const isItemElss = /elss/i.test(item.title);
      const isItemEtf = /\betf\b/i.test(item.title);
      if (isDbFof !== isItemFof || isDbElss !== isItemElss || isDbEtf !== isItemEtf) continue;

      const cleanTitle = this._clean(item.title);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        match = item;
        break;
      }
    }

    if (!match) {
      return {
        status: 'NO_DATA',
        reason: `No matching workbook file found for scheme "${fund.schemeName}" in Zerodha disclosures directory`,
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
        fileName: match.fileName,
        sheetName: match.sheetName,
        defaultPortfolioMonth: this.defaultReportingDate,
        format: this.format,
      },
      filePath: path.join(this.getDisclosuresDir(), match.fileName),
    };
  }
}
