async function check() {
  const r = await fetch('http://127.0.0.1:5001/api/funds/103348');
  const d = await r.json();
  console.log('Holding 0:', d.data.holdings[0]);
  console.log('Allocation 0:', d.data.allocationSummary[0]);
}
check();
