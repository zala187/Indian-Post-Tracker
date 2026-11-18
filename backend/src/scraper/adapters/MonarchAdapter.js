// Monarch Mutual Fund Adapter
import path from 'path';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class MonarchAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'monarch-mf',
      amcName: 'Monarch Networth Capital / Monarch Mutual Fund',
      portalUrl: 'https://www.monarchmf.com',
      disclosureUrl: 'https://www.monarchmf.com/downloads/portfolio-disclosures',
      format: 'xls',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '93_monarch_overnight_2024_09.xls',
      defaultReportingDate: '2026-09-30',
    });

    this.schemeWorkbookMap = {
      '152778': {
        fileName: '93_monarch_overnight_2024_09.xls',
        sheetName: 'MNOVNFD',
        benchmark: 'CRISIL LIQUID OVERNIGHT INDEX',
      },
    };
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const resolved = [];

    for (const scheme of dbSchemes) {
      let mapping = this.schemeWorkbookMap[scheme.schemeCode];
      if (!mapping && scheme.schemeName.toLowerCase().includes('overnight')) {
        mapping = this.schemeWorkbookMap['152778'];
      }
      if (mapping) {
        resolved.push({
          scheme,
          sheetName: mapping.sheetName,
          fileName: mapping.fileName,
          reportingDate: this.defaultReportingDate,
          sourceUrl: this.disclosureUrl,
          benchmark: mapping.benchmark,
        });
      }
    }

    return resolved;
  }

  async resolveScheme(schemeCode, prisma) {
    const code = String(schemeCode).trim();
    const mapping = this.schemeWorkbookMap[code];

    if (!mapping) {
      return {
        status: 'NO_SOURCE',
        reason: `No Monarch workbook configured for scheme code ${code}.`,
        config: null,
        filePath: null,
      };
    }

    const filePath = this.getWorkbookPath(mapping.fileName);
    return {
      status: 'VERIFIED_SOURCE_AVAILABLE',
      reason: null,
      config: {
        schemeCode: code,
        amcCode: this.amcCode,
        amcName: this.amcName,
        officialUrl: this.disclosureUrl,
        fileName: mapping.fileName,
        sheetName: mapping.sheetName,
        defaultPortfolioMonth: this.defaultReportingDate,
        benchmark: mapping.benchmark,
        format: this.format,
      },
      filePath,
    };
  }
}
