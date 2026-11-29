const fs = require('fs');

const f1 = fs.readFileSync('backend/scripts/test-retry-safety-regression.cjs', 'utf8');
const f2 = fs.readFileSync('backend/scripts/test-retry-functionality.cjs', 'utf8');
const f3 = fs.readFileSync('backend/scripts/test-api.js', 'utf8');

console.log('test-retry-safety-regression.cjs lines:', f1.split('\n').length);
console.log('test-retry-functionality.cjs lines:', f2.split('\n').length);
console.log('test-api.js lines:', f3.split('\n').length);

const assertMatches1 = f1.match(/assert\(/g) || [];
console.log('f1 assert calls:', assertMatches1.length);

const assertMatches2 = f2.match(/assert\(/g) || [];
console.log('f2 assert calls:', assertMatches2.length);

const assertMatches3 = f3.match(/assert\(/g) || [];
console.log('f3 assert calls:', assertMatches3.length);
