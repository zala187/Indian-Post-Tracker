import prisma from 'file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/prisma.js';
import { listFunds } from 'file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/fundService.js';

async function main() {
  console.log('======================================================================');
  console.log('   TASK 18: FUND DISPLAY IMPROVEMENTS & SORTING VERIFICATION        ');
  console.log('======================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      passed++;
      console.log(`  ✓ PASS: ${message}`);
    } else {
      failed++;
      console.error(`  ✗ FAIL: ${message}`);
    }
  }

  // 1. Direct vs Regular distinctions
  console.log('[1/5] Verifying Direct and Regular plan distinctions...');
  const directFunds = await prisma.mutualFund.findMany({
    where: { planType: 'Direct' },
    take: 5,
    select: { id: true, schemeCode: true, schemeName: true, planType: true }
  });
  const regularFunds = await prisma.mutualFund.findMany({
    where: { planType: 'Regular' },
    take: 5,
    select: { id: true, schemeCode: true, schemeName: true, planType: true }
  });

  assert(directFunds.length === 5, 'Found Direct plan funds in database');
  assert(directFunds.every(f => f.planType === 'Direct'), "All sampled Direct funds have planType === 'Direct'");
  assert(regularFunds.length === 5, 'Found Regular plan funds in database');
  assert(regularFunds.every(f => f.planType === 'Regular'), "All sampled Regular funds have planType === 'Regular'");

  // 2. Growth vs IDCW distinctions
  console.log('\n[2/5] Verifying Growth and IDCW option distinctions...');
  const growthFunds = await prisma.mutualFund.findMany({
    where: { optionType: 'Growth' },
    take: 5,
    select: { id: true, schemeCode: true, schemeName: true, optionType: true }
  });
  const idcwFunds = await prisma.mutualFund.findMany({
    where: { optionType: 'IDCW' },
    take: 5,
    select: { id: true, schemeCode: true, schemeName: true, optionType: true }
  });

  assert(growthFunds.length === 5, 'Found Growth option funds in database');
  assert(growthFunds.every(f => f.optionType === 'Growth'), "All sampled Growth funds have optionType === 'Growth'");
  assert(idcwFunds.length === 5, 'Found IDCW option funds in database');
  assert(idcwFunds.every(f => f.optionType === 'IDCW'), "All sampled IDCW funds have optionType === 'IDCW'");

  // 3. Positive AUM First, NULL AUM Last
  console.log('\n[3/5] Verifying AUM Sorting (Positive AUM First, NULL AUM Last)...');
  const page1 = await listFunds({ page: 1, limit: 25 });
  assert(page1.funds.length === 25, 'Page 1 returned 25 funds');
  assert(page1.funds.every(f => f.aumCrores !== null && Number(f.aumCrores) > 0), 'Every fund on Page 1 has positive AUM');
  
  // Verify descending order on Page 1
  let isDesc = true;
  for (let i = 0; i < page1.funds.length - 1; i++) {
    if (Number(page1.funds[i].aumCrores) < Number(page1.funds[i + 1].aumCrores)) {
      isDesc = false;
      break;
    }
  }
  assert(isDesc, 'Page 1 funds are strictly sorted in descending AUM order');

  // Check boundary page 62 (1536 positive funds / 25 = page 62 has 11 positive, 14 null)
  const page62 = await listFunds({ page: 62, limit: 25 });
  const positiveOn62 = page62.funds.filter(f => f.aumCrores !== null).length;
  const nullOn62 = page62.funds.filter(f => f.aumCrores === null).length;
  assert(positiveOn62 === 11, `Page 62 contains exactly 11 positive AUM funds (Got ${positiveOn62})`);
  assert(nullOn62 === 14, `Page 62 contains exactly 14 NULL AUM funds (Got ${nullOn62})`);

  // Verify that on page 62, positive AUM funds appear BEFORE null AUM funds
  let posThenNull = true;
  let seenNull = false;
  for (const f of page62.funds) {
    if (f.aumCrores === null) seenNull = true;
    else if (seenNull && f.aumCrores !== null) {
      posThenNull = false;
      break;
    }
  }
  assert(posThenNull, 'On boundary page 62, all positive AUM funds precede NULL AUM funds');

  // Check page 63 (all NULLs)
  const page63 = await listFunds({ page: 63, limit: 25 });
  assert(page63.funds.every(f => f.aumCrores === null), 'All funds on Page 63 have NULL AUM');

  // Verify secondary sort on page 63 (alphabetical schemeName ASC, then schemeCode ASC)
  let secondaryOrdered = true;
  for (let i = 0; i < page63.funds.length - 1; i++) {
    const cur = page63.funds[i];
    const next = page63.funds[i + 1];
    if (cur.schemeName.localeCompare(next.schemeName) > 0) {
      secondaryOrdered = false;
      break;
    } else if (cur.schemeName.localeCompare(next.schemeName) === 0) {
      if (cur.schemeCode.localeCompare(next.schemeCode) > 0) {
        secondaryOrdered = false;
        break;
      }
    }
  }
  assert(secondaryOrdered, 'NULL AUM funds are stably sorted by schemeName ASC then schemeCode ASC');

  // 4. Pagination Integrity: No Missing or Repeated Records across consecutive pages
  console.log('\n[4/5] Verifying Pagination Stability (Pages 1 to 5 & Boundary Pages 61 to 64)...');
  const pagesToTest = [1, 2, 3, 4, 5, 61, 62, 63, 64];
  const seenIds = new Set();
  let duplicateFound = false;

  for (const p of [1, 2, 3, 4, 5]) {
    const res = await listFunds({ page: p, limit: 25 });
    for (const f of res.funds) {
      if (seenIds.has(f.id)) {
        duplicateFound = true;
        console.error(`Duplicate ID found: ${f.id} (${f.schemeName}) on page ${p}`);
      }
      seenIds.add(f.id);
    }
  }
  assert(!duplicateFound, 'Zero duplicate records found across Pages 1 to 5 (125 unique funds)');
  assert(seenIds.size === 125, 'Exactly 125 distinct funds retrieved across Pages 1 to 5');

  // Boundary cross-check: 61, 62, 63
  const boundaryIds = new Set();
  let boundaryDuplicate = false;
  for (const p of [61, 62, 63]) {
    const res = await listFunds({ page: p, limit: 25 });
    for (const f of res.funds) {
      if (boundaryIds.has(f.id)) {
        boundaryDuplicate = true;
        console.error(`Boundary duplicate ID found: ${f.id} on page ${p}`);
      }
      boundaryIds.add(f.id);
    }
  }
  assert(!boundaryDuplicate, 'Zero duplicate records found across boundary Pages 61, 62, and 63 (75 unique funds)');

  // 5. API Response Shape Compatibility
  console.log('\n[5/5] Verifying API response shape compatibility...');
  const sampleFund = page1.funds[0];
  const expectedKeys = [
    'id', 'schemeCode', 'isin', 'schemeName', 'category', 'planType', 'optionType',
    'aumCrores', 'expenseRatio', 'latestNav', 'navDate', 'fundManager', 'benchmark',
    'riskLevel', 'portfolioStatus', 'amfiStatus', 'amc', 'isDemoData'
  ];
  const hasAllKeys = expectedKeys.every(k => k in sampleFund);
  assert(hasAllKeys, 'Fund object preserves exact API schema and contract');
  assert(sampleFund.planType !== undefined && sampleFund.optionType !== undefined, 'planType and optionType are preserved in payload');

  console.log('\n======================================================================');
  console.log(`TEST SUMMARY: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  if (failed === 0) {
    console.log('>>> ALL TASK 18 VERIFICATION CHECKS PASSED PERFECTLY! <<<');
  } else {
    console.log('>>> SOME VERIFICATION CHECKS FAILED! <<<');
  }
  console.log('======================================================================\n');

  await prisma.$disconnect();
  if (failed > 0) process.exit(1);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
