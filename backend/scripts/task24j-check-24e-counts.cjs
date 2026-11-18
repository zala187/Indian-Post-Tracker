const fs = require('fs');
const path = require('path');

const val = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/backups/task24e_security_validation.json'), 'utf8'));
console.log('val keys:', Object.keys(val));
console.log('totalUniqueIsins in 24E:', val.totalUniqueIsins);
console.log('existingCount in 24E:', val.existingCount);
console.log('newCount in 24E:', val.newCount);
