const fs = require('fs');
const path = 'C:\\Users\\zalam\\OneDrive\\Documents\\Anti\\Indian-Post-Tracker\\task25k_consolidated_benchmark_corrections.sql';

const content = fs.readFileSync(path, 'utf8');

const issues = [];

// 1. Check for literal \--
if (content.includes('\\--')) {
  issues.push('Found literal \\--');
}

// 2. Check for HTML entities (&#..., &amp;, &lt;, &gt;, etc.)
const htmlEntityRegex = /&[#a-zA-Z0-9]+;/g;
const htmlMatches = content.match(htmlEntityRegex);
if (htmlMatches) {
  issues.push(`Found HTML entities: ${htmlMatches.join(', ')}`);
}

// 3. Check for backslash before hyphens or comments
const backslashHyphen = /\\-/g;
if (backslashHyphen.test(content)) {
  issues.push('Found backslash before hyphen');
}

// 4. Line by line analysis of comments
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('\\--')) {
    issues.push(`Line ${idx + 1}: contains \\--`);
  }
  if (/&[#a-zA-Z0-9]+;/.test(line)) {
    issues.push(`Line ${idx + 1}: contains HTML entity: ${line}`);
  }
});

console.log('ISSUES COUNT:', issues.length);
if (issues.length > 0) {
  console.log('ISSUES DETAIL:', issues);
} else {
  console.log('NO ISSUES DETECTED. FILE IS 100% CLEAN.');
}
