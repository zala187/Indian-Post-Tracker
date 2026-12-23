// Safe Generic AMC Statutory Disclosure Downloader
// Uses already-installed axios, cheerio, and xlsx dependencies.
// Discovers and validates official XLS/XLSX portfolio disclosure workbooks without
// bypassing WAF/auth, without overwriting existing verified workbooks, and without
// touching any database or dedicated AMC adapter.

import axios from 'axios';
import * as cheerio from 'cheerio';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import xlsx from 'xlsx';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_DISCLOSURES_DIR = path.resolve(__dirname, '../../data/verified-disclosures');
export const DEFAULT_MANIFEST_PATH = path.resolve(
  __dirname,
  '../../data/evidence-notion5/generic_disclosure_download_manifest.json'
);

const XLSX_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // PK.. (OOXML ZIP)
const XLS_SIGNATURE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); // OLE2 CFBF

const SUPPORTED_FORMATS = new Set(['xlsx', 'xls']);
const DEFAULT_USER_AGENT = 'Mozilla/5.0 (compatible; MFTrackerAudit/1.0)';
const WAF_TITLE_REGEX = /just a moment|attention required|access denied|request blocked|bot verification|security check/i;
const WAF_MARKER_REGEX = /cf-browser-verification|cf_chl_opt|cf-challenge|_incapsula_resource|incapsula incident|h-captcha|g-recaptcha|captcha-delivery|px-captcha|access denied.*reference #|bot verification/i;
const PORTFOLIO_HINT_REGEX = /portfolio|monthly|disclosure|holdings|fortnight/i;

export function sanitizeAmcCode(amcCode) {
  const cleaned = String(amcCode || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) {
    throw new Error('Invalid AMC code: cannot derive safe filename.');
  }
  return cleaned;
}

export function resolveSafeTargetPath(disclosuresDir, fileName) {
  if (!fileName || typeof fileName !== 'string') {
    throw new Error('Invalid workbook filename.');
  }
  const baseName = path.basename(fileName);
  if (baseName !== fileName || baseName.includes('..') || baseName.includes('/') || baseName.includes('\\')) {
    throw new Error(`Unsafe workbook filename rejected (path traversal guard): ${fileName}`);
  }
  const rootResolved = path.resolve(disclosuresDir);
  const targetResolved = path.resolve(rootResolved, baseName);
  if (!targetResolved.startsWith(rootResolved + path.sep)) {
    throw new Error(`Resolved path escapes disclosures directory: ${targetResolved}`);
  }
  return targetResolved;
}

export function detectWorkbookSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) {
    return null;
  }
  if (buffer.subarray(0, 4).equals(XLSX_SIGNATURE)) {
    return 'xlsx';
  }
  if (buffer.subarray(0, 8).equals(XLS_SIGNATURE)) {
    return 'xls';
  }
  return null;
}

export function isBlockedContentType(contentType) {
  if (!contentType || typeof contentType !== 'string') return false;
  const lower = contentType.toLowerCase();
  return (
    lower.includes('text/html') ||
    lower.includes('application/xhtml') ||
    lower.includes('application/pdf') ||
    lower.includes('text/plain') ||
    lower.includes('application/json')
  );
}

export function isWafChallengeResponse(status, htmlBody) {
  if (status === 403 || status === 429) return true;
  if (typeof htmlBody !== 'string' || !htmlBody) return false;
  const titleMatch = htmlBody.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (titleMatch && WAF_TITLE_REGEX.test(titleMatch[1])) return true;
  return WAF_MARKER_REGEX.test(htmlBody);
}

/**
 * Discover official workbook links (.xlsx / .xls) from disclosure page HTML.
 * Resolves relative URLs against baseUrl and never accepts PDFs, HTML pages,
 * or non-HTTP(S) links.
 */
export function discoverWorkbookLinks(html, baseUrl, allowedFormats = ['xlsx', 'xls']) {
  const allowed = new Set(
    (Array.isArray(allowedFormats) ? allowedFormats : [allowedFormats])
      .map((f) => String(f).trim().toLowerCase().replace(/^\./, ''))
      .filter((f) => SUPPORTED_FORMATS.has(f))
  );
  if (allowed.size === 0 || typeof html !== 'string' || !html.trim()) {
    return [];
  }

  const $ = cheerio.load(html);
  const candidates = [];
  const seen = new Set();

  $('a[href], [data-href], [data-url]').each((_, el) => {
    const rawHref =
      $(el).attr('href') || $(el).attr('data-href') || $(el).attr('data-url') || '';
    const trimmed = rawHref.trim();
    if (!trimmed || /^(javascript:|mailto:|tel:|#)/i.test(trimmed)) return;

    let resolved;
    try {
      resolved = new URL(trimmed, baseUrl);
    } catch {
      return;
    }

    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return;

    const extMatch = resolved.pathname.match(/\.([a-z0-9]+)$/i);
    if (!extMatch) return;
    const ext = extMatch[1].toLowerCase();
    if (!allowed.has(ext)) return;

    const finalHref = resolved.href;
    if (seen.has(finalHref)) return;
    seen.add(finalHref);

    const label = $(el).text().replace(/\s+/g, ' ').trim();
    const isPortfolioHint =
      PORTFOLIO_HINT_REGEX.test(label) || PORTFOLIO_HINT_REGEX.test(resolved.pathname);

    candidates.push({
      url: finalHref,
      format: ext,
      label: label || null,
      isPortfolioHint,
    });
  });

  // Prioritize links explicitly mentioning portfolio/monthly/disclosure while preserving page order
  candidates.sort((a, b) => Number(b.isPortfolioHint) - Number(a.isPortfolioHint));
  return candidates;
}

export function buildDeterministicFilename(amcCode, sha256Hex, format) {
  const safeCode = sanitizeAmcCode(amcCode);
  const safeFormat = String(format || '').toLowerCase();
  if (!SUPPORTED_FORMATS.has(safeFormat)) {
    throw new Error(`Unsupported workbook format: ${format}`);
  }
  const hashPrefix = String(sha256Hex || '').toLowerCase().slice(0, 12);
  if (!/^[a-f0-9]{12}$/.test(hashPrefix)) {
    throw new Error('Valid SHA-256 hex digest required for deterministic filename.');
  }
  return `${safeCode}_portfolio_${hashPrefix}.${safeFormat}`;
}

export function validateWorkbookFile(filePath, contentType = null) {
  if (isBlockedContentType(contentType)) {
    return {
      valid: false,
      reason: `REJECTED_CONTENT_TYPE:${contentType}`,
      detectedFormat: null,
      sheetCount: 0,
    };
  }

  const buffer = fs.readFileSync(filePath);
  if (buffer.length < 8) {
    return {
      valid: false,
      reason: 'EMPTY_OR_TRUNCATED_FILE',
      detectedFormat: null,
      sheetCount: 0,
    };
  }

  // Reject HTML disguised as HTTP 200 even if content-type header is missing/generic
  const headText = buffer.subarray(0, Math.min(256, buffer.length)).toString('utf8').trimStart();
  if (/^<!doctype\s+html|^<html/i.test(headText)) {
    return {
      valid: false,
      reason: 'HTML_RETURNED_INSTEAD_OF_WORKBOOK',
      detectedFormat: null,
      sheetCount: 0,
    };
  }

  const detectedFormat = detectWorkbookSignature(buffer);
  if (!detectedFormat) {
    return {
      valid: false,
      reason: 'INVALID_WORKBOOK_SIGNATURE',
      detectedFormat: null,
      sheetCount: 0,
    };
  }

  let wb;
  try {
    wb = xlsx.readFile(filePath, { cellDates: true });
  } catch (err) {
    return {
      valid: false,
      reason: `XLSX_PARSE_ERROR:${err.message}`,
      detectedFormat,
      sheetCount: 0,
    };
  }

  const sheetNames = Array.isArray(wb?.SheetNames) ? wb.SheetNames : [];
  if (sheetNames.length === 0) {
    return {
      valid: false,
      reason: 'WORKBOOK_HAS_NO_SHEETS',
      detectedFormat,
      sheetCount: 0,
    };
  }

  let hasNonEmptyRow = false;
  for (const name of sheetNames) {
    const sheet = wb.Sheets[name];
    const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });
    if (rows.some((r) => Array.isArray(r) && r.some((cell) => cell !== null && String(cell).trim() !== ''))) {
      hasNonEmptyRow = true;
      break;
    }
  }

  if (!hasNonEmptyRow) {
    return {
      valid: false,
      reason: 'WORKBOOK_EMPTY_CONTENT',
      detectedFormat,
      sheetCount: sheetNames.length,
    };
  }

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return {
    valid: true,
    reason: null,
    detectedFormat,
    sheetCount: sheetNames.length,
    sizeBytes: buffer.length,
    sha256,
  };
}

function appendManifestEntry(manifestPath, entry) {
  if (!manifestPath) return;
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  let entries = [];
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (Array.isArray(parsed)) entries = parsed;
    } catch {
      // Preserve corrupt manifest? Never silently wipe it — write a sidecar warning entry
      throw new Error(`MANIFEST_PARSE_ERROR: Existing manifest at ${manifestPath} is not valid JSON.`);
    }
  }
  entries.push(entry);
  const tmpPath = `${manifestPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(entries, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, manifestPath);
}

/**
 * Explicitly discover, download to a unique temp file, validate, and safely save
 * an official AMC portfolio disclosure workbook (never overwriting existing files).
 */
export async function downloadAmcDisclosure(amcMeta, options = {}) {
  const {
    httpClient = axios,
    disclosuresDir = DEFAULT_DISCLOSURES_DIR,
    manifestPath = DEFAULT_MANIFEST_PATH,
    timeoutMs = 20000,
    maxBytes = 25 * 1024 * 1024,
    allowedFormats = null,
    candidateIndex = 0,
    recordManifest = true,
  } = options;

  const attemptedAt = new Date().toISOString();
  const baseEntry = {
    amcCode: amcMeta?.code || amcMeta?.amcCode || 'unknown',
    amcName: amcMeta?.name || amcMeta?.amcName || 'Unknown AMC',
    sourceUrl: amcMeta?.disclosureUrl || null,
    finalUrl: null,
    workbookUrl: null,
    workbookFinalUrl: null,
    downloadedAt: attemptedAt,
    httpStatus: null,
    contentType: null,
    sha256: null,
    sizeBytes: null,
    detectedFormat: null,
    sheetCount: 0,
    fileName: null,
    savedPath: null,
    validationOutcome: 'NOT_RUN',
    status: 'FAILED',
    reason: null,
  };

  const finalize = (result) => {
    const entry = { ...baseEntry, ...result };
    if (recordManifest && manifestPath) {
      appendManifestEntry(manifestPath, entry);
    }
    return entry;
  };

  // 1. Exclude PENDING_NFO and non-ACTIVE_DISCLOSURE entries
  const amcStatus = amcMeta?.status || 'UNKNOWN';
  if (amcStatus !== 'ACTIVE_DISCLOSURE') {
    return finalize({
      status: 'EXCLUDED_STATUS',
      validationOutcome: 'SKIPPED',
      reason: `AMC status "${amcStatus}" is excluded from generic disclosure downloads.`,
    });
  }

  // 2. Validate configured workbook formats
  const metaFormat = String(amcMeta?.format || 'xlsx').toLowerCase().replace(/^\./, '');
  const formats = (allowedFormats || [metaFormat, 'xlsx', 'xls'])
    .map((f) => String(f).trim().toLowerCase().replace(/^\./, ''))
    .filter((f) => SUPPORTED_FORMATS.has(f));

  if (!SUPPORTED_FORMATS.has(metaFormat) && !allowedFormats) {
    return finalize({
      status: 'UNSUPPORTED_FORMAT',
      validationOutcome: 'SKIPPED',
      reason: `Configured AMC format "${metaFormat}" is not an Excel workbook format (xls/xlsx).`,
    });
  }

  if (!amcMeta?.disclosureUrl || !/^https?:\/\//i.test(amcMeta.disclosureUrl)) {
    return finalize({
      status: 'MISSING_DISCLOSURE_URL',
      validationOutcome: 'SKIPPED',
      reason: 'Official disclosure URL is missing or invalid.',
    });
  }

  // 3. Fetch official disclosure landing page
  let pageRes;
  try {
    pageRes = await httpClient.get(amcMeta.disclosureUrl, {
      timeout: timeoutMs,
      maxContentLength: 10 * 1024 * 1024,
      responseType: 'text',
      validateStatus: () => true,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });
  } catch (err) {
    return finalize({
      status: 'NETWORK_ERROR',
      validationOutcome: 'PAGE_FETCH_FAILED',
      reason: err.message,
    });
  }

  const pageStatus = pageRes?.status ?? null;
  const pageFinalUrl =
    pageRes?.request?.res?.responseUrl || pageRes?.config?.url || amcMeta.disclosureUrl;
  const pageBody = typeof pageRes?.data === 'string' ? pageRes.data : '';

  if (pageStatus === 403 || pageStatus === 429) {
    return finalize({
      finalUrl: pageFinalUrl,
      httpStatus: pageStatus,
      status: 'BLOCKED_WAF_OR_FORBIDDEN',
      validationOutcome: 'PAGE_BLOCKED',
      reason: `Official disclosure page returned HTTP ${pageStatus}. Refusing to bypass access controls.`,
    });
  }

  if (pageStatus !== 200) {
    return finalize({
      finalUrl: pageFinalUrl,
      httpStatus: pageStatus,
      status: pageStatus === 404 ? 'HTTP_404_NOT_FOUND' : 'PAGE_FETCH_FAILED',
      validationOutcome: 'PAGE_FETCH_FAILED',
      reason: `Official disclosure page returned HTTP ${pageStatus}.`,
    });
  }

  if (isWafChallengeResponse(pageStatus, pageBody) && discoverWorkbookLinks(pageBody, pageFinalUrl, formats).length === 0) {
    return finalize({
      finalUrl: pageFinalUrl,
      httpStatus: pageStatus,
      status: 'BLOCKED_WAF_OR_FORBIDDEN',
      validationOutcome: 'WAF_CHALLENGE_DETECTED',
      reason: 'Official disclosure page appears to serve a WAF/CAPTCHA/bot challenge.',
    });
  }

  // 4. Discover official workbook links
  const links = discoverWorkbookLinks(pageBody, pageFinalUrl, formats);
  if (links.length === 0) {
    return finalize({
      finalUrl: pageFinalUrl,
      httpStatus: pageStatus,
      status: 'NO_WORKBOOK_LINK_FOUND',
      validationOutcome: 'LINK_DISCOVERY_EMPTY',
      reason: 'No static XLS/XLSX workbook links found on the configured official disclosure page (may be SPA/JS-rendered).',
    });
  }

  const chosen = links[Math.min(candidateIndex, links.length - 1)];

  // 5. Download candidate workbook into a unique temporary file first
  fs.mkdirSync(disclosuresDir, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-disclosure-'));
  const tmpFile = path.join(tmpDir, `${sanitizeAmcCode(baseEntry.amcCode)}_${crypto.randomBytes(6).toString('hex')}.${chosen.format}`);

  try {
    let fileRes;
    try {
      fileRes = await httpClient.get(chosen.url, {
        timeout: timeoutMs,
        maxContentLength: maxBytes,
        responseType: 'arraybuffer',
        validateStatus: () => true,
        headers: {
          'User-Agent': DEFAULT_USER_AGENT,
          Referer: pageFinalUrl,
          Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,*/*',
        },
      });
    } catch (err) {
      return finalize({
        finalUrl: pageFinalUrl,
        workbookUrl: chosen.url,
        status: 'DOWNLOAD_ERROR',
        validationOutcome: 'DOWNLOAD_FAILED',
        reason: err.message,
      });
    }

    const fileStatus = fileRes?.status ?? null;
    const fileFinalUrl =
      fileRes?.request?.res?.responseUrl || fileRes?.config?.url || chosen.url;
    const contentType =
      fileRes?.headers?.['content-type'] || fileRes?.headers?.['Content-Type'] || null;

    if (fileStatus === 403 || fileStatus === 429) {
      return finalize({
        finalUrl: pageFinalUrl,
        workbookUrl: chosen.url,
        workbookFinalUrl: fileFinalUrl,
        httpStatus: fileStatus,
        contentType,
        status: 'BLOCKED_WAF_OR_FORBIDDEN',
        validationOutcome: 'WORKBOOK_BLOCKED',
        reason: `Workbook download returned HTTP ${fileStatus}. Refusing to bypass access controls.`,
      });
    }

    if (fileStatus !== 200) {
      return finalize({
        finalUrl: pageFinalUrl,
        workbookUrl: chosen.url,
        workbookFinalUrl: fileFinalUrl,
        httpStatus: fileStatus,
        contentType,
        status: 'DOWNLOAD_FAILED',
        validationOutcome: 'WORKBOOK_HTTP_ERROR',
        reason: `Workbook download returned HTTP ${fileStatus}.`,
      });
    }

    const rawBuf = Buffer.isBuffer(fileRes.data)
      ? fileRes.data
      : Buffer.from(fileRes.data || '');
    fs.writeFileSync(tmpFile, rawBuf);

    // 6. Validate signature, content type, and actual XLS/XLSX parsing
    const validation = validateWorkbookFile(tmpFile, contentType);
    if (!validation.valid) {
      return finalize({
        finalUrl: pageFinalUrl,
        workbookUrl: chosen.url,
        workbookFinalUrl: fileFinalUrl,
        httpStatus: fileStatus,
        contentType,
        sizeBytes: rawBuf.length,
        detectedFormat: validation.detectedFormat,
        sheetCount: validation.sheetCount,
        validationOutcome: 'INVALID_WORKBOOK',
        status: 'INVALID_WORKBOOK',
        reason: validation.reason,
      });
    }

    // 7. Compute safe deterministic filename and never overwrite existing files
    const targetFileName = options.fileName
      ? path.basename(options.fileName)
      : buildDeterministicFilename(baseEntry.amcCode, validation.sha256, validation.detectedFormat);
    const targetPath = resolveSafeTargetPath(disclosuresDir, targetFileName);

    if (fs.existsSync(targetPath)) {
      return finalize({
        finalUrl: pageFinalUrl,
        workbookUrl: chosen.url,
        workbookFinalUrl: fileFinalUrl,
        httpStatus: fileStatus,
        contentType,
        sha256: validation.sha256,
        sizeBytes: validation.sizeBytes,
        detectedFormat: validation.detectedFormat,
        sheetCount: validation.sheetCount,
        fileName: targetFileName,
        savedPath: targetPath,
        validationOutcome: 'VALID_DUPLICATE_EXISTING',
        status: 'SKIPPED_EXISTING_FILE',
        reason: `Target workbook "${targetFileName}" already exists. Existing file preserved without overwrite.`,
      });
    }

    try {
      fs.copyFileSync(tmpFile, targetPath, fs.constants.COPYFILE_EXCL);
    } catch (copyErr) {
      if (copyErr.code === 'EEXIST') {
        return finalize({
          finalUrl: pageFinalUrl,
          workbookUrl: chosen.url,
          workbookFinalUrl: fileFinalUrl,
          httpStatus: fileStatus,
          contentType,
          sha256: validation.sha256,
          sizeBytes: validation.sizeBytes,
          detectedFormat: validation.detectedFormat,
          sheetCount: validation.sheetCount,
          fileName: targetFileName,
          savedPath: targetPath,
          validationOutcome: 'VALID_DUPLICATE_EXISTING',
          status: 'SKIPPED_EXISTING_FILE',
          reason: `Target workbook "${targetFileName}" already exists. Existing file preserved without overwrite.`,
        });
      }
      throw copyErr;
    }
    return finalize({
      finalUrl: pageFinalUrl,
      workbookUrl: chosen.url,
      workbookFinalUrl: fileFinalUrl,
      httpStatus: fileStatus,
      contentType,
      sha256: validation.sha256,
      sizeBytes: validation.sizeBytes,
      detectedFormat: validation.detectedFormat,
      sheetCount: validation.sheetCount,
      fileName: targetFileName,
      savedPath: targetPath,
      validationOutcome: 'VALID_WORKBOOK_SAVED',
      status: 'DOWNLOADED_AND_VALIDATED',
      reason: null,
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
