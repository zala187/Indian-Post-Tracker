// Motilal Oswal AMC Adapter
import path from 'path';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class MotilalAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'motilal-oswal-mf',
      amcName: 'Motilal Oswal Asset Management Company Limited',
      portalUrl: 'https://www.motilaloswalmf.com',
      disclosureUrl: 'https://www.motilaloswalmf.com/download/statutory-disclosure',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
      defaultReportingDate: '2026-09-30',
    });

    this.schemeWorkbookMap = {
      '145552': {
        fileName: 'YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx',
        sheetName: 'YO13',
        expenseRatio: 0.16,
        benchmark: 'NASDAQ 100 TRI',
      },
    };
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const resolved = [];

    for (const scheme of dbSchemes) {
      let mapping = this.schemeWorkbookMap[scheme.schemeCode];
      if (!mapping && scheme.schemeName.toLowerCase().includes('nasdaq')) {
        mapping = this.schemeWorkbookMap['145552'];
      }
      if (mapping) {
        resolved.push({
          scheme,
          sheetName: mapping.sheetName,
          fileName: mapping.fileName,
          reportingDate: this.defaultReportingDate,
          sourceUrl: this.disclosureUrl,
          expenseRatio: mapping.expenseRatio,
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
        reason: `No Motilal Oswal workbook configured for scheme code ${code}.`,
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
        expenseRatio: mapping.expenseRatio,
        benchmark: mapping.benchmark,
        format: this.format,
      },
      filePath,
    };
  }
}
