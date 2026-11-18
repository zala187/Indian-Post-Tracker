// Helios Mutual Fund AMC Adapter
import path from 'path';
import fs from 'fs';
import xlsx from 'xlsx';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class HeliosAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'helios-mf',
      amcName: 'Helios Mutual Fund',
      portalUrl: 'https://www.heliosmf.in',
      disclosureUrl: 'https://www.heliosmf.in/portfolio-disclosure',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '47_helios_flexicap_2026_10.xlsx',
      defaultReportingDate: '2026-10-31',
    });
    this._fileCatalog = null;
  }

  loadFileCatalog() {
    if (this._fileCatalog) return this._fileCatalog;
    const dir = this.getDisclosuresDir();
    const files = fs.readdirSync(dir).filter((f) => f.startsWith('47_helios_') && f.endsWith('.xlsx'));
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
        if (/SCHEME NAME\s*:\s*([^(\r\n]+)/i.test(line)) {
          detectedTitle = line.match(/SCHEME NAME\s*:\s*([^(\r\n]+)/i)[1].trim();
          break;
        }
      }
      if (!detectedTitle) {
        detectedTitle = f.replace(/^47_helios_/i, '').replace(/_2026_10\.xlsx$/i, '');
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
      .replace(/^Helios\s+/i, '')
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
    const catalog = this.loadFileCatalog();
    const resolved = [];

    for (const scheme of dbSchemes) {
      const cleanDb = this._clean(scheme.schemeName);
      let match = null;

      // 1. Exact match
      for (const item of catalog) {
        const cleanTitle = this._clean(item.title);
        if (cleanDb === cleanTitle) {
          match = item;
          break;
        }
      }

      // 2. Substring match
      if (!match) {
        for (const item of catalog) {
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
    let match = null;

    for (const item of catalog) {
      const cleanTitle = this._clean(item.title);
      if (cleanDb === cleanTitle || cleanDb.includes(cleanTitle) || cleanTitle.includes(cleanDb)) {
        match = item;
        break;
      }
    }

    if (!match) {
      return {
        status: 'NO_DATA',
        reason: `No matching workbook file found for scheme "${fund.schemeName}" in Helios disclosures directory`,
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
