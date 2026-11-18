const xlsx = require('../backend/node_modules/xlsx');
const path = require('path');

const sampleFile = path.resolve(__dirname, '../backend/data/verified-disclosures/1_ppfas_flexicap_2024_10.xlsx');
const authenticFile = path.resolve(__dirname, '../backend/data/verified-disclosures/PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx');

const wbSample = xlsx.readFile(sampleFile);
console.log('Sample file sheets:', wbSample.SheetNames);
const sampleData = xlsx.utils.sheet_to_json(wbSample.Sheets[wbSample.SheetNames[0]], { header: 1 }).slice(0, 8);
console.log('Sample file rows 1-8:', sampleData);

const wbAuth = xlsx.readFile(authenticFile);
console.log('\nAuthentic file sheets:', wbAuth.SheetNames);
const authData = xlsx.utils.sheet_to_json(wbAuth.Sheets[wbAuth.SheetNames[0]], { header: 1 }).slice(0, 8);
console.log('Authentic file rows 1-8:', authData);
