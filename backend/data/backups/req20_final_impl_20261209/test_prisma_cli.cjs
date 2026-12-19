console.log('Testing Prisma CLI invocation...');
const { fork } = require('child_process');
const path = require('path');

const prismaBin = path.resolve(__dirname, '../node_modules/prisma/build/index.js');
console.log('Prisma bin path:', prismaBin);

const child = fork(prismaBin, ['-v'], {
  cwd: path.resolve(__dirname, '..'),
  env: {
    ...process.env,
    PRISMA_TELEMETRY_INFORMATION_CHECKED: 'true',
    CHECKPOINT_DISABLE: '1',
  },
  silent: true,
});

child.stdout.on('data', (d) => console.log('STDOUT:', d.toString()));
child.stderr.on('data', (d) => console.error('STDERR:', d.toString()));
child.on('close', (code) => {
  console.log('Exited with code:', code);
  process.exit(code || 0);
});

setTimeout(() => {
  console.log('Timed out after 10s');
  child.kill();
  process.exit(1);
}, 10000);
