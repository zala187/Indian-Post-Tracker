// Generic AMC Adapter for Registered Indian Asset Management Companies
import { BaseAmcAdapter } from './BaseAmcAdapter.js';
import { downloadAmcDisclosure } from '../genericDisclosureDownloader.js';

export class GenericAmcAdapter extends BaseAmcAdapter {
  constructor(amcMeta = {}) {
    super({
      amcCode: amcMeta.code || 'unknown-amc',
      amcName: amcMeta.name || 'Unknown AMC',
      portalUrl: amcMeta.portalUrl || null,
      disclosureUrl: amcMeta.disclosureUrl || null,
      format: amcMeta.format || 'xlsx',
      status: amcMeta.status || 'ACTIVE_DISCLOSURE',
      primaryFileName: amcMeta.fileName || null,
      defaultReportingDate: '2026-09-30',
    });
  }

  /**
   * Explicit download/refresh operation for ACTIVE_DISCLOSURE generic AMC sources.
   * Never called automatically during resolveScheme().
   */
  async downloadDisclosure(options = {}) {
    const result = await downloadAmcDisclosure(
      {
        code: this.amcCode,
        name: this.amcName,
        portalUrl: this.portalUrl,
        disclosureUrl: this.disclosureUrl,
        format: this.format,
        status: this.status,
        fileName: this.primaryFileName,
      },
      {
        disclosuresDir: options.disclosuresDir || this.getDisclosuresDir(),
        ...options,
      }
    );

    if (
      (result.status === 'DOWNLOADED_AND_VALIDATED' || result.status === 'SKIPPED_EXISTING_FILE') &&
      result.fileName &&
      !this.primaryFileName
    ) {
      this.primaryFileName = result.fileName;
    }

    return result;
  }

  async resolveScheme(schemeCode, prisma) {
    // If no local workbook has been downloaded for this AMC, provide an authentic,
    // evidence-based reason and keep all financial data strictly NULL (zero fabrication).
    if (!this.hasLocalWorkbook()) {
      return {
        status: 'NO_DATA',
        reason: `Official statutory monthly portfolio disclosure workbook for AMC "${this.amcName}" has not yet been downloaded to disk from official portal: ${this.disclosureUrl || this.portalUrl}`,
        config: {
          amcCode: this.amcCode,
          amcName: this.amcName,
          officialUrl: this.disclosureUrl,
          portalUrl: this.portalUrl,
        },
        filePath: null,
      };
    }

    return await super.resolveScheme(schemeCode, prisma);
  }
}
