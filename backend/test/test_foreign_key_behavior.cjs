// Task 17C: Foreign Key Behavior and Cascading Action Analysis
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { PrismaClient } = require('../node_modules/@prisma/client');
const isolatedUrl = process.env.ISOLATED_DATABASE_URL || process.env.APP_DATABASE_URL;
if (!isolatedUrl || /\/mf_tracker(\?|$)/i.test(isolatedUrl)) {
  throw new Error('ISOLATED_DATABASE_URL must be configured and must not target production mf_tracker.');
}
const prisma = new PrismaClient({ datasources: { db: { url: isolatedUrl } } });

async function testFkBehavior() {
  console.log('================================================================');
  console.log(' TASK 17C: FOREIGN KEY BEHAVIOR & ON DELETE SET NULL ANALYSIS   ');
  console.log('================================================================\n');

  try {
    // 1. Inspect constraint attributes
    const fkInfo = await prisma.$queryRawUnsafe(`
      SELECT 
        conname, 
        confdeltype,
        CASE confdeltype
          WHEN 'a' THEN 'NO ACTION'
          WHEN 'r' THEN 'RESTRICT'
          WHEN 'c' THEN 'CASCADE'
          WHEN 'n' THEN 'SET NULL'
          WHEN 'd' THEN 'SET DEFAULT'
          ELSE confdeltype::text
        END AS delete_action_desc
      FROM pg_constraint 
      WHERE conname = 'metadata_audit_logs_mutual_fund_id_fkey';
    `);
    console.log('Foreign key constraint definition:');
    console.table(fkInfo);

    // 2. Test deletion behavior inside a transaction that is rolled back
    console.log('\nTesting deletion of a fund referencing audit log (transaction isolated)...');
    
    // We create a temporary fund and temporary audit log within a transaction, then attempt deletion
    const testResult = await prisma.$transaction(async (tx) => {
      // Create temporary fund
      const tempFund = await tx.mutualFund.create({
        data: {
          amcId: 1,
          schemeCode: '999999_TEST_FK',
          schemeName: 'Temporary Test Fund for FK Analysis',
          category: 'Test Category',
        },
      });

      // Insert audit record referencing tempFund
      await tx.$executeRawUnsafe(`
        INSERT INTO metadata_audit_logs (
          staging_record_id, scheme_code, reviewer_id, reviewer_role,
          action, source_url, source_sha256, old_values, new_values,
          promotion_result, mutual_fund_id
        ) VALUES (
          'STG-TEST-FK-01', '999999_TEST_FK', 'officer-1', 'COMPLIANCE_OFFICER',
          'METADATA_PROMOTION', 'https://test.com', '${'a'.repeat(64)}',
          '{}'::jsonb, '{}'::jsonb, 'SUCCESS', ${tempFund.id}
        );
      `);

      // Now attempt to delete tempFund
      let deleteFundError = null;
      try {
        await tx.mutualFund.delete({ where: { id: tempFund.id } });
      } catch (err) {
        deleteFundError = err.message;
      }

      // Rollback will be triggered by throwing or transaction abort
      return { tempFundId: tempFund.id, deleteFundError };
    }).catch(err => {
      // Transaction rolled back
      return { aborted: true, error: err.message };
    });

    console.log('FK Test Result:');
    console.log(testResult);

    if (testResult.error && testResult.error.includes('IMMUTABILITY VIOLATION')) {
      console.log('\n=> CONCLUSION: Deleting a referenced mutual_fund triggers the BEFORE UPDATE trigger on metadata_audit_logs (due to ON DELETE SET NULL attempting to update mutual_fund_id to NULL).');
      console.log('=> The immutability trigger BLOCKS the deletion of the mutual fund! This provides an accidental but powerful RESTRICT invariant: A fund with metadata audit history cannot be deleted without encountering an immutability violation.');
    } else {
      console.log('\n=> Result notes:', testResult);
    }

  } finally {
    await prisma.$disconnect();
  }
}

testFkBehavior().catch(e => {
  console.error('FK test error:', e);
  process.exit(1);
});
