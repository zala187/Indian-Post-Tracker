// AMFI Daily Feed Fetcher and Parser
// URL: https://www.amfiindia.com/spages/NAVAll.txt
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import prisma from '../prisma.js';
import { parseAmfiDate } from './dateUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const AMFI_NAV_URL = 'https://www.amfiindia.com/spages/NAVAll.txt';

/**
 * Downloads the raw text feed from AMFI.
 */
export async function downloadAmfiFeed(options = {}) {
  const timeout = options.timeout || 30000;
  console.log(`[AMFI Feed] Downloading official AMFI master feed from ${AMFI_NAV_URL}...`);

  const response = await axios.get(AMFI_NAV_URL, {
    timeout,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
      Accept: 'text/plain, */*',
    },
  });

  return response.data;
}

/**
 * Parses raw AMFI feed text into structured records.
 */
export function parseAmfiFeed(rawText) {
  const lines = rawText.split('\n');
  const records = [];

  let currentCategory = 'Other Schemes';
  let currentAmc = 'Other Mutual Fund';
  let currentSecType = 'OTHER';

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine ? rawLine.trim() : '';
    if (!line) continue;
    if (line.startsWith('Scheme Code;ISIN')) continue;

    // Detect section headers
    if (line.startsWith('Open Ended Schemes')) {
      currentSecType = 'OPEN';
      const match = line.match(/\((.*?)\)/);
      currentCategory = match && match[1] ? match[1].trim() : line.trim();
      continue;
    }
    if (line.startsWith('Close Ended Schemes')) {
      currentSecType = 'CLOSE';
      currentCategory = line.trim();
      continue;
    }
    if (line.startsWith('Interval Fund Schemes')) {
      currentSecType = 'INTERVAL';
      currentCategory = line.trim();
      continue;
    }

    if (line.includes(';')) {
      const tokens = line.split(';');
      if (tokens.length >= 6) {
        const schemeCode = tokens[0].trim();
        const isinGrowth = tokens[1] && tokens[1].trim() !== '-' ? tokens[1].trim() : null;
        const isinReinvest = tokens[2] && tokens[2].trim() !== '-' ? tokens[2].trim() : null;
        const schemeName = tokens[3] ? tokens[3].trim() : '';

        let planType = 'Regular';
        let optionType = 'Growth';
        let nav = null;
        let dateStr = '';

        if (tokens.length >= 8) {
          const rawPlan = tokens[4] ? tokens[4].trim() : '';
          const rawOption = tokens[5] ? tokens[5].trim() : '';
          nav = parseFloat(tokens[6]);
          dateStr = tokens[7] ? tokens[7].trim() : '';

          planType = rawPlan.toLowerCase().includes('direct') ? 'Direct' : 'Regular';
          optionType =
            rawOption.toLowerCase().includes('idcw') || rawOption.toLowerCase().includes('div')
              ? 'IDCW'
              : 'Growth';
        } else {
          // 6 tokens format
          nav = parseFloat(tokens[4]);
          dateStr = tokens[5] ? tokens[5].trim() : '';

          // Infer from schemeName
          const nameLower = schemeName.toLowerCase();
          planType = nameLower.includes('direct') ? 'Direct' : 'Regular';
          optionType =
            nameLower.includes('idcw') || nameLower.includes('dividend') ? 'IDCW' : 'Growth';
        }

        records.push({
          schemeCode,
          isin: isinGrowth || isinReinvest || null,
          schemeName,
          category: currentCategory,
          amcName: currentAmc,
          planType,
          optionType,
          latestNav: isNaN(nav) ? null : nav,
          navDate: parseAmfiDate(dateStr),
          sectionType: currentSecType,
        });
      }
    } else {
      // Header for AMC (e.g. "HDFC Mutual Fund", "PPFAS Mutual Fund")
      if (line.length > 3 && !line.includes(';')) {
        currentAmc = line.replace(/Mutual Fund.*/i, 'Mutual Fund').trim();
      }
    }
  }

  return records;
}

/**
 * Downloads and parses AMFI master data, returning a Map keyed by schemeCode.
 */
export async function getAmfiMasterMap(options = {}) {
  let rawText;
  try {
    rawText = await downloadAmfiFeed(options);
  } catch (err) {
    const candidates = [
      path.resolve(__dirname, '../../data/verified-disclosures/NAVAll.txt'),
      path.resolve(__dirname, '../../data/NAVAll.txt'),
    ];
    const localBackupPath = candidates.find((p) => fs.existsSync(p));
    if (localBackupPath) {
      console.log(`[AMFI Feed] Remote feed unavailable (${err.message}). Using local backup feed from ${localBackupPath}`);
      rawText = fs.readFileSync(localBackupPath, 'utf-8');
    } else {
      throw err;
    }
  }
  const records = parseAmfiFeed(rawText);
  const map = new Map();
  for (const r of records) {
    if (r.schemeCode) {
      map.set(r.schemeCode, r);
    }
  }
  console.log(`[AMFI Feed] Parsed ${map.size} total schemes from AMFI.`);
  return map;
}

/**
 * Downloads live AMFI feed, parses all dynamic schemes (without hardcoding),
 * updates latestNav and navDate in isolated database, and creates a batchSyncLog.
 *
 * @param {object} [options]
 * @param {number} [options.timeout=30000] - Download timeout in ms
 * @param {number} [options.chunkSize=250] - Database update batch size
 * @returns {Promise<object>} Sync summary containing dynamic scheme counts and update metrics
 */
export async function syncAmfiFeedToDatabase(options = {}) {
  const startTime = Date.now();
  console.log('[AMFI Daily Sync] Initiating live AMFI master feed update...');
  const rawText = await downloadAmfiFeed(options);
  const records = parseAmfiFeed(rawText);
  const dynamicCount = records.length;
  console.log(`[AMFI Daily Sync] Dynamically parsed ${dynamicCount} schemes from live AMFI source.`);

  // Filter records with valid numeric NAV and date
  const validNavRecords = records.filter(
    (r) => r.schemeCode && r.latestNav !== null && !isNaN(r.latestNav) && r.navDate
  );

  // Read existing schemes in the active (isolated) database
  const dbFunds = await prisma.mutualFund.findMany({
    select: { id: true, schemeCode: true },
  });
  const dbFundMap = new Map(dbFunds.map((f) => [f.schemeCode, f.id]));

  let updatedCount = 0;
  const chunkSize = options.chunkSize || 250;

  for (let i = 0; i < validNavRecords.length; i += chunkSize) {
    const chunk = validNavRecords.slice(i, i + chunkSize);
    const updates = [];

    for (const r of chunk) {
      const fundId = dbFundMap.get(r.schemeCode);
      if (fundId) {
        updates.push(
          prisma.mutualFund.update({
            where: { id: fundId },
            data: {
              latestNav: r.latestNav,
              navDate: new Date(`${r.navDate}T00:00:00.000Z`),
            },
          })
        );
      }
    }

    if (updates.length > 0) {
      await prisma.$transaction(updates);
      updatedCount += updates.length;
    }
  }

  const durationMs = Date.now() - startTime;

  // Record audit execution in batch_sync_logs table
  const syncLog = await prisma.batchSyncLog.create({
    data: {
      syncType: 'DAILY_NAV',
      status: 'SUCCESS',
      recordsProcessed: updatedCount,
      source: AMFI_NAV_URL,
      executionTimeMs: durationMs,
      completedAt: new Date(),
    },
  });

  console.log(
    `[AMFI Daily Sync] Completed in ${(durationMs / 1000).toFixed(2)}s: ${dynamicCount} downloaded, ${updatedCount} updated in database (Log ID: ${syncLog.id}).`
  );

  return {
    success: true,
    totalDownloadedSchemes: dynamicCount,
    validNavRecordsCount: validNavRecords.length,
    updatedInDb: updatedCount,
    executionTimeMs: durationMs,
    logId: syncLog.id,
  };
}
