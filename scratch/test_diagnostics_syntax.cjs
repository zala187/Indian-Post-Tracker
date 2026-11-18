const path = require('path');
const backendDir = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\backend';
require(path.join(backendDir, 'node_modules/dotenv')).config({ path: path.join(backendDir, '.env') });
const { PrismaClient } = require(path.join(backendDir, 'node_modules/@prisma/client'));
const prisma = new PrismaClient();

async function main() {
  // Test GET DIAGNOSTICS ROW_COUNT on a temporary table created and dropped inside the test
  // This does NOT touch mutual_funds or any permanent tables.
  await prisma.$executeRawUnsafe(`
    DO $$
    DECLARE
        v_test_count INT;
    BEGIN
        CREATE TEMP TABLE _test_diagnostics (id INT);
        INSERT INTO _test_diagnostics VALUES (1), (2), (3);
        GET DIAGNOSTICS v_test_count = ROW_COUNT;
        IF v_test_count <> 3 THEN
            RAISE EXCEPTION 'Diagnostics test failed: expected 3, got %', v_test_count;
        END IF;
        DROP TABLE _test_diagnostics;
    END $$;
  `);
  console.log('GET DIAGNOSTICS ROW_COUNT test succeeded on temp table!');
  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
