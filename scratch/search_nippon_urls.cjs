async function searchNipponUrls() {
  const candidates = [
    'https://mf.nipponindiaim.com/InvestorServices/SID/NipponIndia-Corporate-Bond-Fund.pdf',
    'https://mf.nipponindiaim.com/InvestorServices/SID/Nippon_India_Corporate_Bond_Fund_SID.pdf',
    'https://mf.nipponindiaim.com/InvestorServices/SIDDebt/NipponIndia-Corporate-Bond-Fund.pdf',
    'https://mf.nipponindiaim.com/InvestorServices/SIDDebt/NipponIndia_Corporate_Bond_Fund.pdf',
    'https://mf.nipponindiaim.com/InvestorServices/Scheme-Information-Document',
    'https://mf.nipponindiaim.com/investor-service/offer-documents',
    'https://mf.nipponindiaim.com/funds-and-performance/debt-funds/nippon-india-corporate-bond-fund'
  ];

  for (const url of candidates) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, method: 'HEAD' });
      console.log(`[${res.status}] ${url}`);
    } catch(e) {
      console.log(`[ERR] ${url}: ${e.message}`);
    }
  }
}

searchNipponUrls().catch(console.error);
