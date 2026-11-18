const urls = [
  { name: 'groww_elss', url: 'https://assets-netstorage.growwmf.in/compliance_docs/Downloads/SID/Equity%20Funds/Groww%20ELSS%20Tax%20Saver%20Fundx.pdf' },
  { name: 'groww_largecap', url: 'https://assets-netstorage.growwmf.in/compliance_docs/Downloads/SID/Equity%20Funds/Groww%20Large%20Cap%20Fund.pdf' },
  { name: 'hdfc_midcap', url: 'https://files.hdfcfund.com/s3fs-public/2025-11/HDFC%20Mid%20Cap%20Fund-SID.pdf' },
  { name: 'hdfc_top100', url: 'https://files.hdfcfund.com/s3fs-public/2023-04/SCHEME%20INFORMATION%20DOCUMENT%20HDFC%20Top%20100%20Fund.pdf' },
  { name: 'motilal_nasdaq', url: 'https://www.motilaloswalmf.com/download/sid/2026/may/SID_Motilal%20Oswal%20Nasdaq%20100%20Fund%20of%20Fund.pdf' },
  { name: 'sbi_largemidcap', url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGGNUnnNDjwerK7Frt-_FmAZXSfDuW7wkN_h16Bui-s_JBSq8AaXgFSjxx85m1FSGviAq7XsOT-fTXZH4hrf3Xi32TTQdh2BsfU0R7BoJyBnwBi3USlh6xd3zsq5szNq7DJw4QXe_07tMOKxZpjQZ23jW21KRTOw2Px4OrSZRnj9mWMOX_ACQzd_PuxHKYJaffc' }
];

async function checkUrls() {
  for (const u of urls) {
    try {
      const res = await fetch(u.url, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' } });
      console.log(`${u.name}: status=${res.status}, finalUrl=${res.url}`);
    } catch(e) {
      console.log(`${u.name}: error=${e.message}`);
    }
  }
}
checkUrls();
