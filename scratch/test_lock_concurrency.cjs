const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lockFile = path.resolve(__dirname, '../backend/monthly-sync.lock');

console.log('=== TEST: CONCURRENCY LOCK PREVENTION ===');

// 1. Manually create a fake lock with current process PID (which is alive!)
const activeLock = {
  pid: process.pid,
  startedAt: new Date().toISOString(),
  args: ['--test-active'],
  user: 'TestUser',
  host: 'TestHost',
};

fs.writeFileSync(lockFile, JSON.stringify(activeLock, null, 2), 'utf8');
console.log(`1. Created mock active lockfile with alive PID: ${process.pid}`);

// 2. Spawn monthly-sync.js in a separate child process
console.log('2. Spawning monthly-sync.js to verify it aborts with exit code 2...');
const res = spawnSync('node', ['backend/scripts/monthly-sync.js', '--dry-run', '--limit=1'], {
  encoding: 'utf8',
  cwd: path.resolve(__dirname, '..'),
});

console.log(`3. Child process exited with code: ${res.status}`);
console.log(`4. Child process output contains LOCK ERROR: ${res.stderr.includes('OVERLAPPING SYNC EXECUTION PREVENTED') || res.stdout.includes('OVERLAPPING SYNC EXECUTION PREVENTED')}`);

// 5. Clean up lock
if (fs.existsSync(lockFile)) {
  fs.unlinkSync(lockFile);
  console.log('5. Cleaned up mock lockfile.');
}

if (res.status === 2) {
  console.log('\n>>> CONCURRENCY LOCK PREVENTION: PASS (Exit code 2 verified)');
} else {
  console.error('\n>>> CONCURRENCY LOCK PREVENTION: FAIL (Expected code 2, got ' + res.status + ')');
  process.exit(1);
}
