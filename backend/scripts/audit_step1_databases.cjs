/**
 * PROMPT 6A - Read-Only Forensic Audit Script 1:
 * Verify Database Connections, Identities, and Baseline Numbers
 */

const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PROD_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker?schema=public';
const TEST_URL = 'postgresql://postgres:7043@localhost:5432/mf_tracker_task4_isolated?schema=public';

const prismaProd = new PrismaClient({ datasources: { db: { url: PROD_URL } } });
const prismaTest = new PrismaClient({ datasources: { db: { url: TEST_URL } } });

async function verifyDatabases() {
  console.log('=== 1. VERIFYING DATABASE IDENTITIES & ACCESS ===\n');

  // Verify DB names via raw query
  const prodDbName = await prismaProd.$queryRaw`SELECT current_database() as db, current_user as u, version() as v;`;
  console.log('Production DB Identity:', prodDbName[0]);

  const testDbName = await prismaTest.$queryRaw`SELECT current_database() as db, current_user as u, version() as v;`;
  console.log('Test DB Identity:', testDbName[0]);

  console.log('\n=== 2. PRODUCTION DATABASE (mf_tracker) CURRENT STATE ===');
  const prodHoldings = await prismaProd.fundHolding.count();
  const prodFunds = await prismaProd.mutualFund.count();
  const prodVerifiedFunds = await prismaProd.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const prodUnavailableFunds = await prismaProd.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const prodSecurities = await prismaProd.security.count();
  const prodSyncLogs = await prismaProd.batchSyncLog.count();

  console.log(`  Holdings: ${prodHoldings}`);
  console.log(`  Mutual Funds Total: ${prodFunds}`);
  console.log(`  PORTFOLIO_VERIFIED: ${prodVerifiedFunds}`);
  console.log(`  PORTFOLIO_UNAVAILABLE: ${prodUnavailableFunds}`);
  console.log(`  Securities: ${prodSecurities}`);
  console.log(`  Batch Sync Logs: ${prodSyncLogs}`);

  console.log('\n=== 3. ISOLATED TEST DATABASE (mf_tracker_task4_isolated) CURRENT STATE ===');
  const testHoldings = await prismaTest.fundHolding.count();
  const testFunds = await prismaTest.mutualFund.count();
  const testVerifiedFunds = await prismaTest.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } });
  const testUnavailableFunds = await prismaTest.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_UNAVAILABLE' } });
  const testSecurities = await prismaTest.security.count();
  const testSyncLogs = await prismaTest.batchSyncLog.count();

  console.log(`  Holdings: ${testHoldings}`);
  console.log(`  Mutual Funds Total: ${testFunds}`);
  console.log(`  PORTFOLIO_VERIFIED: ${testVerifiedFunds}`);
  console.log(`  PORTFOLIO_UNAVAILABLE: ${testUnavailableFunds}`);
  console.log(`  Securities: ${testSecurities}`);
  console.log(`  Batch Sync Logs: ${testSyncLogs}`);

  console.log('\n=== 4. DELTA BETWEEN TEST AND PRODUCTION ===');
  console.log(`  Holdings Delta: ${testHoldings - prodHoldings}`);
  console.log(`  Verified Funds Delta: ${testVerifiedFunds - prodVerifiedFunds}`);
  console.log(`  Unavailable Funds Delta: ${testUnavailableFunds - prodUnavailableFunds}`);
  console.log(`  Securities Delta: ${testSecurities - prodSecurities}`);
  console.log(`  Sync Logs Delta: ${testSyncLogs - prodSyncLogs}`);

  await prismaProd.$disconnect();
  await prismaTest.$disconnect();
}

verifyDatabases().catch(console.error);
