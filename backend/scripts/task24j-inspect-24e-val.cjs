const fs = require('fs');
const path = require('path');
const val = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24e_security_validation.json')));

console.log('Task 24E top sectors:', val.topSectors);
console.log('Sample existing in 24E:');
val.sampleExisting.forEach(s => console.log(s.isin, s.name));
