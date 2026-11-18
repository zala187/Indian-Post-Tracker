// HDFC Mutual Fund Adapter
import path from 'path';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class HdfcAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'hdfc-mf',
      amcName: 'HDFC Asset Management Company Limited',
      portalUrl: 'https://www.hdfcfund.com',
      disclosureUrl: 'https://www.hdfcfund.com/statutory-disclosure/portfolio-disclosures',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx',
      defaultReportingDate: '2026-09-30',
    });

    this.schemeWorkbookMap = {
      '119018': {
        fileName: 'Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx',
        sheetName: 'HDFCT2',
        expenseRatio: 1.04,
        benchmark: 'NIFTY 100 TRI',
      },
      '118989': {
        fileName: 'Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx',
        sheetName: 'MIDCAP',
        expenseRatio: 0.95,
        benchmark: 'NIFTY MIDCAP 150 TRI',
      },
    };
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const resolved = [];

    const nameMap = {
      'large cap': this.schemeWorkbookMap['119018'],
      'top 100': this.schemeWorkbookMap['119018'],
      'mid cap': this.schemeWorkbookMap['118989'],
      'mid-cap': this.schemeWorkbookMap['118989'],
    };

    for (const scheme of dbSchemes) {
      let mapping = this.schemeWorkbookMap[scheme.schemeCode];
      if (!mapping) {
        const lowerName = scheme.schemeName.toLowerCase();
        for (const [key, map] of Object.entries(nameMap)) {
          if (lowerName.includes(key)) {
            mapping = map;
            break;
          }
        }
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
        reason: `No HDFC workbook configured for scheme code ${code}.`,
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
