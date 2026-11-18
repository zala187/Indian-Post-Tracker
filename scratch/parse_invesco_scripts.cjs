const fs = require('fs');

const html = fs.readFileSync('scratch/invesco_equity.html', 'utf8');

// Find all script tags
const scripts = html.match(/<script[^>]*src="([^"]+)"[^>]*>/gi) || [];
console.log('Scripts count:', scripts.length);
scripts.forEach(s => console.log(' ', s));

// Find any inline JSON or API paths
const apiPaths = Array.from(new Set(html.match(/\/api\/[a-zA-Z0-9_\-\/]+/gi) || []));
console.log('API paths in HTML:', apiPaths);

// Check if there is a form or select for schemes/months
const selects = html.match(/<select[^>]*>[\s\S]*?<\/select>/gi) || [];
console.log('Select tags count:', selects.length);

const inputs = html.match(/<input[^>]+>/gi) || [];
console.log('Input tags count:', inputs.length);
