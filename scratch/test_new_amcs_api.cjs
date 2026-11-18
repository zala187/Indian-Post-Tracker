async function getFund(code) {
  const res = await fetch(`http://127.0.0.1:5001/api/funds/${code}`);
  const data = await res.json();
  console.log(`\n======================================================================`);
  console.log(`Scheme Code: ${code} (HTTP ${res.status})`);
  if (!data.success) {
    console.error('Error:', data.error);
    return;
  }
  const f = data.data.fund;
  const allocations = data.data.allocationSummary || [];
  const holdings = data.data.holdings || [];

  console.log(`Scheme Name:        ${f.schemeName || f.name}`);
  console.log(`AMC:                ${f.amcName} (${f.amcCode})`);
  console.log(`Portfolio Status:   ${f.portfolioStatus}`);
  console.log(`Portfolio Month:    ${f.portfolioMonth}`);
  console.log(`Family AUM:         ₹${f.familyAumCrores ? f.familyAumCrores.toLocaleString('en-IN') : 'N/A'} Cr`);
  console.log(`Plan AUM:           ${f.planAumCrores !== null && f.planAumCrores !== undefined ? '₹' + f.planAumCrores : 'NULL (not disclosed)'}`);
  console.log(`Portfolio Value:    ₹${f.portfolioMarketValueCrores ? f.portfolioMarketValueCrores.toLocaleString('en-IN') : 'N/A'} Cr`);
  console.log(`Total Holdings:     ${holdings.length}`);
  console.log(`Allocations Count:  ${allocations.length}`);
  allocations.forEach(a => console.log(`   ${a.label || a.assetType}: ${a.percentageOfNav}% (${a.holdingsCount} holdings)`));
  
  console.log('Top 3 Holdings:');
  holdings.slice(0, 3).forEach(h => {
    console.log(`   ${h.isin} | ${h.name} | ${h.assetType} | Qty: ${h.quantity ? Number(h.quantity).toLocaleString() : 'N/A'} | Weight: ${h.percentageOfNav}%`);
  });
}

async function main() {
  await getFund('103348'); // DSP Liquid
  await getFund('103490'); // Quantum Value
  await getFund('149450'); // Samco Flexi Cap
  await getFund('153906'); // Zerodha Nifty 50
  await getFund('152135'); // Helios Flexi Cap
}

main().catch(console.error);
