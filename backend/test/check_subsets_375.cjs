const { PrismaClient } = require('../node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  // Let's check various queries that could yield 375
  // Could 375 be related to:
  // 1. Any single AMC? We already checked, no single AMC has 375 total funds.
  // 2. What about verified funds in any AMC? No single AMC has 375 verified funds.
  // 3. What about unverified funds in any AMC?
  // Let's check unverified funds per AMC:
  const amcs = await prisma.amc.findMany({
    include: {
      mutualFunds: {
        select: { id: true, schemeCode: true, portfolioStatus: true, planType: true, optionType: true }
      }
    }
  });

  console.log('Unverified fund counts per AMC:');
  for (const a of amcs) {
    const unverified = a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length;
    if (unverified === 375) {
      console.log(`FOUND AMC with exactly 375 unverified funds: ${a.id} ${a.code} ${a.name}`);
    }
  }

  // 4. What about any AMC where total funds minus something is 375?
  // For example, Axis Mutual Fund has 397 funds. 397 - 22 = 375!
  // In Tier 1, there are 22 AMCs!
  // What if someone calculated: 9316 + 375?
  // Where did 9691 come from?
  // Look at the numbers in Tier 1:
  // 2511, 1373, 943, 435, 421, 397, 321, 312, 284, 282, 277, 249, 220, 199, 178, 151, 145, 144, 130, 122, 114, 108
  // If someone summed them manually:
  // Let's test summing them:
  // 2511 + 1373 = 3884
  // + 943 = 4827
  // + 435 = 5262
  // + 421 = 5683
  // + 397 = 6080
  // + 321 = 6401
  // + 312 = 6713
  // + 284 = 6997
  // + 282 = 7279
  // + 277 = 7556
  // + 249 = 7805
  // + 220 = 8025
  // + 199 = 8224
  // + 178 = 8402
  // + 151 = 8553
  // + 145 = 8698
  // + 144 = 8842
  // + 130 = 8972
  // + 122 = 9094
  // + 114 = 9208
  // + 108 = 9316.
  
  // What if DSP (ID 12, 361 funds) was added, plus something? 361 + 14 = 375!
  // What if an AMC from verified AMCs was mistakenly included in Tier 1?
  // For example:
  // If DSP (361 total funds) or Tata (407) or SBI (494) or HDFC (579)...
  // What about DSP unverified funds? DSP has 200 unverified funds.
  // Tata has 190 unverified funds.
  // Motilal has 216 unverified funds.
  // SBI has 218 unverified funds.
  
  // Let's check: Is there any combination of unverified funds in the 15 AMCs that equals 375?
  const uv15 = amcs.filter(a => a.mutualFunds.some(f => f.portfolioStatus === 'PORTFOLIO_VERIFIED'))
                   .map(a => ({ id: a.id, code: a.code, uv: a.mutualFunds.filter(f => f.portfolioStatus !== 'PORTFOLIO_VERIFIED').length }));
  
  console.log('15 verified AMCs and their unverified counts:');
  console.log(uv15);

  // Check pairs in uv15
  for (let i = 0; i < uv15.length; i++) {
    for (let j = i + 1; j < uv15.length; j++) {
      if (uv15[i].uv + uv15[j].uv === 375) {
        console.log(`Pair in 15 verified AMCs: ${uv15[i].code} (${uv15[i].uv}) + ${uv15[j].code} (${uv15[j].uv}) = 375`);
      }
    }
  }

  // Check triplets in uv15
  for (let i = 0; i < uv15.length; i++) {
    for (let j = i + 1; j < uv15.length; j++) {
      for (let k = j + 1; k < uv15.length; k++) {
        if (uv15[i].uv + uv15[j].uv + uv15[k].uv === 375) {
          console.log(`Triplet in 15 verified AMCs: ${uv15[i].code} (${uv15[i].uv}) + ${uv15[j].code} (${uv15[j].uv}) + ${uv15[k].uv} = 375`);
        }
      }
    }
  }

  // What about any subset of AMCs across all 56?
  // Let's check all pairs summing to 375:
  for (let i = 0; i < amcs.length; i++) {
    for (let j = i + 1; j < amcs.length; j++) {
      if (amcs[i].mutualFunds.length + amcs[j].mutualFunds.length === 375) {
        console.log(`All AMCs Pair: ${amcs[i].code} (${amcs[i].mutualFunds.length}) + ${amcs[j].code} (${amcs[j].mutualFunds.length}) = 375`);
      }
    }
  }

  await prisma.$disconnect();
}
run().catch(console.error);
