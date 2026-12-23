import fs from 'fs';
import { AMC_STATUTORY_REGISTRY } from 'file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/scraper/sourceRegistry.js';

const exc = JSON.parse(fs.readFileSync('backend/data/evidence-notion5/req13_amc_exception_report.json', 'utf8'));
const zeroVerifiedAmcs = exc.amcExceptions.filter((a) => a.verified === 0);

async function probeUrl(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MFTrackerAudit/1.0)' },
      redirect: 'follow',
      signal: controller.signal,
    });
    const ct = res.headers.get('content-type') || '';
    const text = await res.text();
    const xlsxLinks = [...new Set((text.match(/https?:\/\/[^"'\\s<>]+\.xlsx?(?:\?[^"'\\s<>]*)?/gi) || []))];
    const relLinks = [...new Set((text.match(/\/[^"'\\s<>]+\.xlsx?(?:\?[^"'\\s<>]*)?/gi) || []))];
    const totalLinks = xlsxLinks.length + relLinks.length;
    const isChallenge = /cloudflare|captcha|access denied|attention required|just a moment|incapsula/i.test(text);

    let classification;
    if (res.status === 403 || res.status === 429 || isChallenge) {
      classification = 'WAF_OR_BOT_CHALLENGE';
    } else if (res.status === 404) {
      classification = 'HTTP_404_NOT_FOUND';
    } else if (!res.ok) {
      classification = `HTTP_${res.status}`;
    } else if (totalLinks > 0) {
      classification = 'DIRECT_SPREADSHEET_LINKS_FOUND';
    } else {
      classification = 'SPA_OR_DYNAMIC_NO_STATIC_XLSX_LINKS';
    }

    return {
      url,
      finalUrl: res.url,
      httpStatus: res.status,
      contentType: ct,
      bodyLength: text.length,
      staticXlsxLinksCount: totalLinks,
      sampleLinks: [...xlsxLinks, ...relLinks].slice(0, 5),
      classification,
    };
  } catch (err) {
    return {
      url,
      httpStatus: null,
      classification: err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: err.message,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const probedAt = new Date().toISOString();
  const amfiProbe = await probeUrl('https://www.amfiindia.com/online-center/portfolio-disclosure', 15000);
  console.log('AMFI_PROBE:', JSON.stringify(amfiProbe));

  const matrix = [];
  for (const a of zeroVerifiedAmcs) {
    const reg = AMC_STATUTORY_REGISTRY[a.amcCode];
    const targetUrl = reg?.disclosureUrl || reg?.portalUrl || null;
    if (!targetUrl) {
      matrix.push({
        amcCode: a.amcCode,
        unavailableSchemes: a.unavailable,
        disclosureUrl: null,
        classification: 'NO_REGISTRY_URL',
      });
      continue;
    }
    const probe = await probeUrl(targetUrl);
    matrix.push({
      amcCode: a.amcCode,
      unavailableSchemes: a.unavailable,
      disclosureUrl: targetUrl,
      ...probe,
    });
    console.log(`PROBE ${a.amcCode} (${a.unavailable}): HTTP=${probe.httpStatus} | ${probe.classification} | links=${probe.staticXlsxLinksCount || 0}`);
  }

  const outDir = 'backend/data/evidence-notion5';
  const summaryByClass = {};
  for (const m of matrix) summaryByClass[m.classification] = (summaryByClass[m.classification] || 0) + 1;

  fs.writeFileSync(
    `${outDir}/task3_external_amc_source_matrix.json`,
    JSON.stringify({ probedAt, amfiProbe, investigatedAmcCount: matrix.length, summaryByClass, matrix }, null, 2),
    'utf8'
  );

  // Build remaining 4 required artifacts accurately from actual probe outcomes
  const directLinks = matrix.filter((m) => m.classification === 'DIRECT_SPREADSHEET_LINKS_FOUND');
  fs.writeFileSync(
    `${outDir}/task3_external_download_manifest.json`,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      directSpreadsheetAmcsFound: directLinks.length,
      downloads: [],
      note: directLinks.length === 0
        ? 'Zero zero-verified AMC portals exposed direct static .xlsx/.xls download links via respectful non-bypass HTTP fetch (all were SPA/WAF/404/network-gated).'
        : 'See task3_external_amc_source_matrix.json for discovered URLs.',
    }, null, 2),
    'utf8'
  );

  fs.writeFileSync(
    `${outDir}/task3_external_processing_results.json`,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      productionWrites: 0,
      isolatedWrites: 0,
      officialDocumentsRetrieved: 0,
      schemesResolved: 0,
      directLinkCandidatesForFollowUp: directLinks.map((d) => ({ amcCode: d.amcCode, sampleLinks: d.sampleLinks })),
    }, null, 2),
    'utf8'
  );

  fs.writeFileSync(
    `${outDir}/task3_updated_remaining_exceptions.json`,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      stillUnavailableSchemes: 8161,
      historicalDisclosureOnlySchemes: 292,
      blockerBreakdownByProbeClass: summaryByClass,
    }, null, 2),
    'utf8'
  );

  fs.writeFileSync(
    `${outDir}/task3_updated_coverage_summary.json`,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      productionWrites: 0,
      totalSchemes: 14430,
      portfolioVerified: 5977,
      historicalDisclosureOnly: 292,
      portfolioUnavailable: 8161,
      amcsInvestigated: matrix.length,
      summaryByClass,
      task3Status: 'PARTIAL',
    }, null, 2),
    'utf8'
  );

  console.log('\nSUMMARY_BY_CLASS:', JSON.stringify(summaryByClass));
}

main().catch((e) => { console.error(e); process.exit(1); });
