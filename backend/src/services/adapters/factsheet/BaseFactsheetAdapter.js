// Base Factsheet & Statutory Document Adapter
// Uses 100% native Node.js built-ins (crypto, fs, path, zlib) - Zero external dependencies.

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';

export class BaseFactsheetAdapter {
  constructor({ amcCode, amcName, portalUrl }) {
    this.amcCode = amcCode;
    this.amcName = amcName;
    this.portalUrl = portalUrl;
  }

  /**
   * Calculate SHA-256 hash of a file buffer or file path
   */
  calculateSha256(input) {
    const buffer = Buffer.isBuffer(input) ? input : fs.readFileSync(input);
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  /**
   * Validate that buffer is a valid PDF
   */
  validatePdfHeader(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 10) return false;
    const header = buffer.subarray(0, 8).toString('latin1');
    return header.startsWith('%PDF-');
  }

  /**
   * Decompress all FlateDecode streams in a PDF buffer
   */
  extractStreams(buffer) {
    const str = buffer.toString('latin1');
    const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match;
    const streams = [];
    let index = 0;

    while ((match = streamRegex.exec(str)) !== null) {
      index++;
      const dict = match[1];
      const rawData = match[2];
      let decompressed = null;
      let isFlate = false;

      if (dict.includes('/FlateDecode')) {
        isFlate = true;
        try {
          decompressed = zlib.inflateSync(Buffer.from(rawData, 'latin1')).toString('latin1');
        } catch (e) {
          // Stream might be truncated or invalid flate
          decompressed = null;
        }
      } else {
        decompressed = rawData;
      }

      streams.push({
        index,
        dict,
        isFlate,
        decompressed
      });
    }

    return streams;
  }

  /**
   * Abstract: Must be implemented by AMC-specific adapter
   */
  async extractMetadata(filePath, schemeCode) {
    throw new Error(`extractMetadata() must be implemented by ${this.constructor.name}`);
  }
}
