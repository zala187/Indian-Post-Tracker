// Automated Unit & Safety Test Suite for Generic AMC Disclosure Downloader
// Uses mocked HTTP responses only — zero external network requests, zero DB access.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import xlsx from 'xlsx';
import {
  downloadAmcDisclosure,
  discoverWorkbookLinks,
  resolveSafeTargetPath,
} from '../src/scraper/genericDisclosureDownloader.js';
import { GenericAmcAdapter } from '../src/scraper/adapters/GenericAmcAdapter.js';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name} -> ${err.message}`);
    failed++;
  }
}

function makeWorkbookBuffer(bookType = 'xlsx') {
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.aoa_to_sheet([
    ['ISIN', 'Instrument Name', '% to NAV'],
    ['INE040A01034', 'HDFC Bank Limited', 8.5],
  ]);
  xlsx.utils.book_append_sheet(wb, ws, 'Portfolio');
  return xlsx.write(wb, { type: 'buffer', bookType });
}

function createMockHttpClient(routes) {
  return {
    get: async (url, config = {}) => {
      if (!(url in routes)) {
        throw new Error(`Unexpected unmocked URL requested: ${url}`);
      }
      const entry = routes[url];
      if (typeof entry === 'function') return entry(url, config);
      return {
        status: entry.status ?? 200,
        data: entry.data,
        headers: entry.headers || {},
        request: { res: { responseUrl: entry.finalUrl || url } },
        config: { url },
      };
    },
  };
}

async function main() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'generic-dl-test-'));
  const disclosuresDir = path.join(tmpRoot, 'disclosures');
  const manifestPath = path.join(tmpRoot, 'manifest.json');
  fs.mkdirSync(disclosuresDir, { recursive: true });

  const validXlsxBuf = makeWorkbookBuffer('xlsx');
  const validXlsBuf = makeWorkbookBuffer('biff8');

  try {
    await test('1. discoverWorkbookLinks resolves relative URLs and ignores PDFs/HTML/javascript', () => {
      const html = `
        <a href="/downloads/scheme.pdf">PDF</a>
        <a href="/downloads/about.html">HTML</a>
        <a href="javascript:void(0)">JS</a>
        <a href="/downloads/monthly-portfolio-nov2026.xlsx?v=1">Monthly Portfolio XLSX</a>
        <a href="https://cdn.example.com/archive/debt.xls">Debt XLS</a>
      `;
      const links = discoverWorkbookLinks(html, 'https://amc.example.com/disclosures/index.html');
      assert.equal(links.length, 2);
      assert.equal(links[0].url, 'https://amc.example.com/downloads/monthly-portfolio-nov2026.xlsx?v=1');
      assert.equal(links[0].format, 'xlsx');
      assert.equal(links[1].url, 'https://cdn.example.com/archive/debt.xls');
      assert.equal(links[1].format, 'xls');
    });

    await test('2. Valid XLSX downloads, passes signature/parse validation, and logs manifest', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-a.example.com/disclosures': {
          status: 200,
          data: '<a href="/files/portfolio.xlsx">Monthly Portfolio</a>',
        },
        'https://amc-a.example.com/files/portfolio.xlsx': {
          status: 200,
          headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
          data: validXlsxBuf,
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-a-mf', name: 'AMC A', disclosureUrl: 'https://amc-a.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'DOWNLOADED_AND_VALIDATED');
      assert.equal(res.detectedFormat, 'xlsx');
      assert.equal(res.sheetCount, 1);
      assert.match(res.sha256, /^[a-f0-9]{64}$/);
      assert.ok(fs.existsSync(res.savedPath));
    });

    await test('3. Valid XLS downloads and passes OLE2 signature/parse validation', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-b.example.com/disclosures': {
          status: 200,
          data: '<a href="/files/portfolio.xls">Monthly Portfolio XLS</a>',
        },
        'https://amc-b.example.com/files/portfolio.xls': {
          status: 200,
          headers: { 'content-type': 'application/vnd.ms-excel' },
          data: validXlsBuf,
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-b-mf', name: 'AMC B', disclosureUrl: 'https://amc-b.example.com/disclosures', format: 'xls', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'DOWNLOADED_AND_VALIDATED');
      assert.equal(res.detectedFormat, 'xls');
      assert.ok(fs.existsSync(res.savedPath));
    });

    await test('4. HTML returned as HTTP 200 is rejected', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-html.example.com/disclosures': {
          status: 200,
          data: '<a href="/files/fake.xlsx">Portfolio</a>',
        },
        'https://amc-html.example.com/files/fake.xlsx': {
          status: 200,
          headers: { 'content-type': 'application/octet-stream' },
          data: Buffer.from('<!DOCTYPE html><html><body>Error 404</body></html>'),
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-html-mf', name: 'AMC HTML', disclosureUrl: 'https://amc-html.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'INVALID_WORKBOOK');
      assert.equal(res.reason, 'HTML_RETURNED_INSTEAD_OF_WORKBOOK');
      assert.equal(res.savedPath, null);
    });

    await test('5. HTTP 403 on disclosure page fails closed without bypass', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-403.example.com/disclosures': {
          status: 403,
          data: '<html>Access Denied</html>',
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-403-mf', name: 'AMC 403', disclosureUrl: 'https://amc-403.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'BLOCKED_WAF_OR_FORBIDDEN');
      assert.equal(res.httpStatus, 403);
    });

    await test('6. Missing workbook link reports NO_WORKBOOK_LINK_FOUND', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-empty.example.com/disclosures': {
          status: 200,
          data: '<html><body><a href="/terms.pdf">Terms</a></body></html>',
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-empty-mf', name: 'AMC Empty', disclosureUrl: 'https://amc-empty.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'NO_WORKBOOK_LINK_FOUND');
    });

    await test('7. Invalid workbook bytes are rejected', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-bad.example.com/disclosures': {
          status: 200,
          data: '<a href="/files/corrupt.xlsx">Portfolio</a>',
        },
        'https://amc-bad.example.com/files/corrupt.xlsx': {
          status: 200,
          headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
          data: Buffer.from('NOT_A_REAL_EXCEL_FILE_123456'),
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-bad-mf', name: 'AMC Bad', disclosureUrl: 'https://amc-bad.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'INVALID_WORKBOOK');
      assert.equal(res.reason, 'INVALID_WORKBOOK_SIGNATURE');
    });

    await test('8. Duplicate filename / existing file is preserved and never overwritten', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-a.example.com/disclosures': {
          status: 200,
          data: '<a href="/files/portfolio.xlsx">Monthly Portfolio</a>',
        },
        'https://amc-a.example.com/files/portfolio.xlsx': {
          status: 200,
          headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
          data: validXlsxBuf,
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-a-mf', name: 'AMC A', disclosureUrl: 'https://amc-a.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'SKIPPED_EXISTING_FILE');
      assert.ok(fs.existsSync(res.savedPath));
    });

    await test('9. Path traversal filenames are rejected', () => {
      assert.throws(() => resolveSafeTargetPath(disclosuresDir, '../evil.xlsx'), /path traversal/i);
      assert.throws(() => resolveSafeTargetPath(disclosuresDir, 'sub\\evil.xlsx'), /path traversal/i);
    });

    await test('10. PENDING_NFO entries are always excluded', async () => {
      const httpClient = createMockHttpClient({});
      const res = await downloadAmcDisclosure(
        { code: 'nfo-mf', name: 'Pending NFO AMC', disclosureUrl: 'https://nfo.example.com/disclosures', format: 'xlsx', status: 'PENDING_NFO' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'EXCLUDED_STATUS');
    });

    await test('11. GenericAmcAdapter.resolveScheme does NOT auto-download; downloadDisclosure works explicitly', async () => {
      let calls = 0;
      const httpClient = {
        get: async (url) => {
          calls++;
          if (url === 'https://amc-gen.example.com/disclosures') {
            return { status: 200, data: '<a href="/p.xlsx">Monthly Portfolio</a>', request: { res: { responseUrl: url } }, config: { url } };
          }
          return { status: 200, headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }, data: validXlsxBuf, request: { res: { responseUrl: url } }, config: { url } };
        },
      };
      const adapter = new GenericAmcAdapter({
        code: 'amc-gen-mf',
        name: 'Generic Test AMC',
        disclosureUrl: 'https://amc-gen.example.com/disclosures',
        format: 'xlsx',
        status: 'ACTIVE_DISCLOSURE',
      });
      const before = await adapter.resolveScheme('999001', null);
      assert.equal(before.status, 'NO_DATA');
      assert.equal(calls, 0);

      const dl = await adapter.downloadDisclosure({ httpClient, disclosuresDir, manifestPath });
      assert.equal(dl.status, 'DOWNLOADED_AND_VALIDATED');
      assert.equal(adapter.primaryFileName, dl.fileName);
      assert.equal(calls, 2);
    });

    await test('12. Normal pages with cdnjs.cloudflare.com or email-decode.min.js are NOT misclassified as WAF', async () => {
      const httpClient = createMockHttpClient({
        'https://amc-spa.example.com/disclosures': {
          status: 200,
          data: '<html><head><title>Mutual Fund Scheme Portfolios</title><script src="https://cdnjs.cloudflare.com/ajax/libs/waypoints/4.0.1/noframework.waypoints.min.js"></script><script src="/cdn-cgi/scripts/email-decode.min.js"></script></head><body><div id="root"></div></body></html>',
        },
      });
      const res = await downloadAmcDisclosure(
        { code: 'amc-spa-mf', name: 'AMC SPA', disclosureUrl: 'https://amc-spa.example.com/disclosures', format: 'xlsx', status: 'ACTIVE_DISCLOSURE' },
        { httpClient, disclosuresDir, manifestPath }
      );
      assert.equal(res.status, 'NO_WORKBOOK_LINK_FOUND');
      assert.equal(res.validationOutcome, 'LINK_DISCOVERY_EMPTY');
    });
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main();
