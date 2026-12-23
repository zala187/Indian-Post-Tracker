const fs = require('fs');
const path = require('path');
const axios = require('axios');

async function main() {
  const amcAuditPath = path.resolve(__dirname, '../data/amc_source_audit.json');
  const amcData = JSON.parse(fs.readFileSync(amcAuditPath, 'utf8'));
  const recorded = amcData.recordedSources;

  console.log(`Probing official disclosure URLs for all ${recorded.length} AMCs...\n`);

  const results = [];

  for (let i = 0; i < recorded.length; i++) {
    const amc = recorded[i];
    console.log(`[${i + 1}/${recorded.length}] Checking ${amc.code} (${amc.name})...`);
    const targetUrl = amc.disclosureUrl;

    const entry = {
      id: amc.id,
      code: amc.code,
      name: amc.name,
      totalFunds: amc.totalFunds,
      targetUrl,
      httpStatus: null,
      contentType: null,
      server: null,
      wafDetected: null,
      pageArchitecture: null,
      accessibilityVerdict: null,
      errorDetails: null
    };

    if (!targetUrl || targetUrl === 'N/A') {
      entry.accessibilityVerdict = 'NO_URL_RECORDED';
      results.push(entry);
      continue;
    }

    try {
      const resp = await axios.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Sec-Ch-Ua': '"Chromium";v="130", "Google Chrome";v="130", "Not?A_Brand";v="99"',
          'Sec-Ch-Ua-Mobile': '?0',
          'Sec-Ch-Ua-Platform': '"Windows"'
        },
        timeout: 12000,
        maxRedirects: 5,
        validateStatus: () => true // capture any status code
      });

      entry.httpStatus = resp.status;
      entry.contentType = resp.headers['content-type'] || 'N/A';
      entry.server = resp.headers['server'] || resp.headers['via'] || 'N/A';

      const body = typeof resp.data === 'string' ? resp.data : '';
      const headersStr = JSON.stringify(resp.headers).toLowerCase();

      // Detect WAF
      if (resp.status === 403 || resp.status === 503) {
        if (/cloudflare|cf-ray/i.test(headersStr) || /attention required|cloudflare/i.test(body)) {
          entry.wafDetected = 'Cloudflare WAF / Bot Management';
          entry.accessibilityVerdict = 'BLOCKED_BY_WAF_CLOUDFLARE';
        } else if (/akamai|edge/i.test(headersStr) || /akamai/i.test(body)) {
          entry.wafDetected = 'Akamai Bot Manager';
          entry.accessibilityVerdict = 'BLOCKED_BY_WAF_AKAMAI';
        } else if (/incapsula|imperva/i.test(headersStr) || /incapsula/i.test(body)) {
          entry.wafDetected = 'Imperva / Incapsula';
          entry.accessibilityVerdict = 'BLOCKED_BY_WAF_IMPERVA';
        } else {
          entry.wafDetected = 'Generic HTTP 403 Forbidden / Anti-Scraping Shield';
          entry.accessibilityVerdict = 'BLOCKED_BY_HTTP_403';
        }
      } else if (resp.status === 200) {
        // Detect single page app vs static table
        if (/<div id="root"|<div id="__next"|<div id="app"|<app-root/i.test(body) && !/<table|<a href="[^"]*\.xlsx?"/i.test(body)) {
          entry.pageArchitecture = 'Client-Side SPA (React/Next/Angular) - Requires Client JavaScript Execution';
          entry.accessibilityVerdict = 'DYNAMIC_SPA_REQUIRES_JS_RUNTIME';
        } else if (/<a [^>]*href="[^"]*\.(xlsx?|zip|csv)"/i.test(body)) {
          entry.pageArchitecture = 'Server-Rendered HTML with direct workbook links';
          entry.accessibilityVerdict = 'STATIC_HTML_WITH_DIRECT_LINKS';
        } else {
          entry.pageArchitecture = 'Server-Rendered HTML / Form Portal';
          entry.accessibilityVerdict = 'PORTAL_FORM_OR_DYNAMIC_DROPDOWN';
        }
      } else if (resp.status === 404) {
        entry.accessibilityVerdict = 'HTTP_404_NOT_FOUND';
      } else {
        entry.accessibilityVerdict = `HTTP_${resp.status}`;
      }
    } catch (err) {
      entry.errorDetails = err.message;
      if (err.code === 'ECONNABORTED' || /timeout/i.test(err.message)) {
        entry.accessibilityVerdict = 'CONNECTION_TIMEOUT';
      } else if (err.code === 'ENOTFOUND') {
        entry.accessibilityVerdict = 'DNS_RESOLUTION_FAILED';
      } else {
        entry.accessibilityVerdict = `NETWORK_ERROR_${err.code || 'UNKNOWN'}`;
      }
    }

    results.push(entry);
    console.log(`  -> Status: ${entry.httpStatus || 'ERR'}, Verdict: ${entry.accessibilityVerdict}`);
  }

  // Summary
  console.log('\n=== PROBE RESULTS SUMMARY ===');
  const verdictCounts = {};
  results.forEach(r => {
    verdictCounts[r.accessibilityVerdict] = (verdictCounts[r.accessibilityVerdict] || 0) + 1;
  });
  console.log(verdictCounts);

  fs.writeFileSync(
    path.resolve(__dirname, '../data/amc_36_probe_results.json'),
    JSON.stringify(results, null, 2)
  );
  console.log('\nSaved results to backend/data/amc_36_probe_results.json');
}

main();
