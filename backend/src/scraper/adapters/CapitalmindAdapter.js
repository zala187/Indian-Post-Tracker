// Capitalmind Mutual Fund Adapter
import path from 'path';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class CapitalmindAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'capitalmind-mf',
      amcName: 'Capitalmind Financial Services Pvt. Ltd.',
      portalUrl: 'https://www.capitalmindmf.com',
      disclosureUrl: 'https://www.capitalmindmf.com/downloads',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: '62_capitalmind_cmflexi_2024_09.xlsx',
      defaultReportingDate: '2026-09-30',
    });

    this.schemeWorkbookMap = {
      '152702': {
        fileName: '62_capitalmind_cmflexi_2024_09.xlsx',
        sheetName: 'CMFLEXI_30th September 2026',
        benchmark: 'NIFTY 500 TRI',
      },
    };
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const resolved = [];

    for (const scheme of dbSchemes) {
      let mapping = this.schemeWorkbookMap[scheme.schemeCode];
      if (!mapping && scheme.schemeName.toLowerCase().includes('flexi')) {
        mapping = this.schemeWorkbookMap['152702'];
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
        reason: `No Capitalmind workbook configured for scheme code ${code}.`,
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
