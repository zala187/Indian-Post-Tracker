// PPFAS Mutual Fund Adapter
import path from 'path';
import { BaseAmcAdapter } from './BaseAmcAdapter.js';

export class PpfasAdapter extends BaseAmcAdapter {
  constructor() {
    super({
      amcCode: 'ppfas-mf',
      amcName: 'PPFAS Asset Management Pvt. Ltd.',
      portalUrl: 'https://amc.ppfas.com',
      disclosureUrl: 'https://amc.ppfas.com/downloads/portfolio-disclosure/',
      format: 'xlsx',
      status: 'ACTIVE_DISCLOSURE',
      primaryFileName: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
      defaultReportingDate: '2026-09-30',
    });

    this.schemeWorkbookMap = {
      '122639': {
        fileName: 'PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
        sheetName: 'PPFCF',
        expenseRatio: 0.62,
        benchmark: 'NIFTY 500 TRI',
      },
      '148958': {
        fileName: 'PPCHF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
        sheetName: 'PPCHF',
        expenseRatio: 0.30,
        benchmark: 'CRISIL HYBRID 85+15 CONSERVATIVE INDEX',
      },
      '143269': {
        fileName: 'PPLF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
        sheetName: 'PPLF',
        expenseRatio: 0.16,
        benchmark: 'CRISIL LIQUID DEBT A-I INDEX',
      },
      '147481': {
        fileName: 'PPTSF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx',
        sheetName: 'PPTSF',
        expenseRatio: 0.68,
        benchmark: 'NIFTY 500 TRI',
      },
    };
  }

  async discoverSchemes(prisma, options = {}) {
    const dbSchemes = await super.discoverSchemes(prisma, options);
    const resolved = [];

    const nameMap = {
      'flexi cap': this.schemeWorkbookMap['122639'],
      'conservative hybrid': this.schemeWorkbookMap['148958'],
      'liquid': this.schemeWorkbookMap['143269'],
      'tax saver': this.schemeWorkbookMap['147481'],
      'elss': this.schemeWorkbookMap['147481'],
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
        reason: `No PPFAS workbook configured for scheme code ${code}.`,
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
