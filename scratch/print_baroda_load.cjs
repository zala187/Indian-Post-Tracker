const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const barodaPdf = path.resolve('backend/data/evidence-task6/baroda_large_midcap_sid.pdf');
const buf = fs.readFileSync(barodaPdf);
const str = buf.toString('latin1');

const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let m = streamRegex.exec(str);
let decomp = zlib.inflateSync(Buffer.from(m[1], 'latin1')).toString('latin1');

const parenMatches = decomp.match(/\(([^)]+)\)/g);
const words = parenMatches.map(p => p.slice(1, -1));

const loadStart = words.findIndex(w => w.includes('Load Structure'));
console.log('Words around Load Structure:');
console.log(words.slice(loadStart, loadStart + 60).join(' '));
