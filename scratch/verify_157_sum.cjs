const list1 = [
  { sheet: 'LIQUID', count: 6 },
  { sheet: 'ULTRA', count: 10 },
  { sheet: 'CREDIT RISK', count: 12 },
  { sheet: 'USTST', count: 10 },
  { sheet: 'DYNAMICTERM', count: 10 },
  { sheet: 'MEDIUM TERM', count: 6 },
  { sheet: 'GILT', count: 6 },
  { sheet: 'MONEYMARKET', count: 10 },
  { sheet: 'CONSERVATIVE HYBRID', count: 6 },
  { sheet: 'CORP BOND', count: 8 },
  { sheet: 'BANKING PSU', count: 12 },
  { sheet: 'IPAF', count: 4 },
  { sheet: 'LIQUIDETF', count: 1 },
  { sheet: 'OVERNIGHT', count: 10 },
  { sheet: 'FRF', count: 4 },
  { sheet: 'SDLGSEC2028', count: 4 },
  { sheet: 'SDLGSEC2033', count: 4 },
  { sheet: 'SDLGSEC2027', count: 4 },
  { sheet: 'BSE LIQUID ETF', count: 1 },
  { sheet: 'US DEBT FOF', count: 4 },
  { sheet: '10YR GSEC ETF', count: 1 },
  { sheet: 'FINSERV SECT DEBT', count: 4 },
  { sheet: 'FMP SR 270 1172D', count: 4 },
  { sheet: 'FMP SR 267 1172D', count: 4 },
];

let sum = 0;
for (const item of list1) sum += item.count;
console.log('Count of sheets in list1:', list1.length);
console.log('Sum of list1 (without CONSTANT MATURITY and SHORT):', sum);
