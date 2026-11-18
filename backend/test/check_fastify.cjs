const path = require('path');
try {
  const p = require.resolve('fastify', { paths: [path.resolve(__dirname, '../')] });
  console.log('Fastify resolved at:', p);
} catch (e) {
  console.error('Resolve error:', e.message);
}
