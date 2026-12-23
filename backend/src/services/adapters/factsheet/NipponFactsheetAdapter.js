// Nippon India Mutual Fund Factsheet / SID Adapter
// Implements safe extraction of Fund Manager, Benchmark, Exit Load, and Effective Date
// for Nippon India Corporate Bond Fund (AMFI: 109472) from official statutory SID PDF.
// 100% Native Node.js built-ins - Zero external dependencies.

import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { BaseFactsheetAdapter } from './BaseFactsheetAdapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const NIPPON_DEFAULT_SID_PATH = path.resolve(
  __dirname,
  '../../../../data/evidence-task6/nippon_corp_bond_sid_official.pdf'
);
export const NIPPON_OFFICIAL_URL =
  'https://mf.nipponindiaim.com/InvestorServices/SIDDebt/NipponIndia-Corporate-Bond-Fund-SID.pdf';
export const NIPPON_SID_LISTING_URL =
  'https://mf.nipponindiaim.com/investor-services/downloads/scheme-information-document/';
export const NIPPON_EXPECTED_SHA256 =
  '7c5a365a27ded48393370e01b2aa443f340404fc0d782d3227b429772b7c7a88';

export class NipponFactsheetAdapter extends BaseFactsheetAdapter {
  constructor() {
    super({
      amcCode: 'nippon-mf',
      amcName: 'Nippon Life India Asset Management Limited',
      portalUrl: 'https://mf.nipponindiaim.com',
    });
  }

  _extractCollapsedText(buffer) {
    const raw = buffer.toString('latin1');
    const streamRe = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let m;
    const parts = [];
    while ((m = streamRe.exec(raw)) !== null) {
      if (!m[1].includes('/FlateDecode')) continue;
      try {
        const dec = zlib.inflateSync(Buffer.from(m[2], 'latin1')).toString('latin1');
        const toks = dec.match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g);
        if (toks) {
          parts.push(toks.map((t) => t.slice(1, -1).replace(/\\([()\\])/g, '$1')).join(''));
        }
      } catch {
        // Ignore truncated/non-flate streams
      }
    }
    return parts.join('\n').replace(/\s+/g, ' ');
  }

  async extractMetadataForScheme({ filePath, schemeCode, schemeName, sourceUrl = NIPPON_OFFICIAL_URL }) {
    const buf = fs.readFileSync(filePath);
    if (!this.validatePdfHeader(buf)) {
      throw new Error(`Invalid PDF header for ${filePath}`);
    }
    const sha256 = this.calculateSha256(buf);
    const text = this._extractCollapsedText(buf);

    if (!/Scheme Information Document/i.test(text)) {
      throw new Error(`Document missing statutory "Scheme Information Document" header: ${filePath}`);
    }

    const coreName = schemeName.replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
    const normText = text.replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').toLowerCase();
    if (!normText.includes(coreName.toLowerCase())) {
      throw new Error(`Document scheme identity mismatch: expected "${schemeName}" in ${filePath}`);
    }

    const datedMatch = text.match(/This Scheme Information Document is dated\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i);
    let effectiveDate = null;
    if (datedMatch) {
      const parsed = new Date(`${datedMatch[1]} UTC`);
      if (!Number.isNaN(parsed.getTime())) {
        effectiveDate = parsed.toISOString().slice(0, 10);
      }
    }

    const benchmarkMatch = text.match(
      /AMFI Tier I Benchmark\s*[-–:]\s*(?:en-[A-Z]{2}\s*)*((?:NIFTY|BSE|S&P BSE|CRISIL)[^.;\n]{3,80}?)(?:\s*en-[A-Z]{2}|\s{2,}|Benchmark Riskometer|\*|$)/i
    );
    const exitLoadMatch = text.match(/Exit Load:\s*(?:en-[A-Z]{2}\s*)*([^.;\n]{3,140}?)(?:\s*en-[A-Z]{2}|w\.e\.f\.|XII\.|$)/i);
    const fmMatch = text.match(/Name of the Other Scheme managed\s+(?:en-[A-Z]{2}\s*)*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/);

    return {
      schemeCode: String(schemeCode),
      amcCode: this.amcCode,
      schemeName,
      evidenceType: 'PRIMARY_SID',
      sourceUrl,
      sourceSha256: sha256,
      publicationDate: datedMatch ? datedMatch[1] : null,
      effectiveDate,
      fundManager: fmMatch ? fmMatch[1].trim() : null,
      benchmark: benchmarkMatch ? benchmarkMatch[1].trim() : null,
      exitLoad: exitLoadMatch ? exitLoadMatch[1].trim() : null,
      confidence: datedMatch && benchmarkMatch && fmMatch ? 'HIGH' : 'PARTIAL',
    };
  }

  async extractMetadata(filePath = NIPPON_DEFAULT_SID_PATH, schemeCode = '109472') {
    if (String(schemeCode) !== '109472') {
      throw new Error(`Use extractMetadataForScheme() for scheme ${schemeCode}`);
    }
    const res = await this.extractMetadataForScheme({
      filePath,
      schemeCode: '109472',
      schemeName: 'Nippon India Corporate Bond Fund',
      sourceUrl: NIPPON_OFFICIAL_URL,
    });
    return {
      ...res,
      exitLoad: res.exitLoad && /^NIL/i.test(res.exitLoad) ? 'NIL' : res.exitLoad,
    };
  }
}
