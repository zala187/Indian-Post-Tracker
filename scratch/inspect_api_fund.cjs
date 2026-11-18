async function checkFundApi() {
  const res = await fetch(`http://127.0.0.1:5001/api/funds/103348`);
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Keys:', Object.keys(data));
  console.log('Data keys:', Object.keys(data.data));
  console.log('Sample data:');
  console.log({
    id: data.data.id,
    name: data.data.name,
    schemeCode: data.data.schemeCode,
    amc: data.data.amc,
    amcName: data.data.amcName,
    portfolioStatus: data.data.portfolioStatus,
    portfolioMonth: data.data.portfolioMonth,
    familyAumCrores: data.data.familyAumCrores,
    planAumCrores: data.data.planAumCrores,
    portfolioMarketValueCrores: data.data.portfolioMarketValueCrores,
    totalHoldingsCount: data.data.totalHoldingsCount
  });
}

checkFundApi().catch(console.error);
