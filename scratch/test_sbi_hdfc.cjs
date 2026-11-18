const sbiCandidates = [
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-large-and-midcap-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-bluechip-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-large-cap-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-focused-equity-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid---sbi-focused-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid-sbi-focused-equity-fund.pdf',
  'https://www.sbimf.com/docs/default-source/lists/sid_kim/sid-sbi-bluechip-fund.pdf'
];

async function testSbiAndHdfc() {
  console.log('Testing SBI URLs:');
  for (const u of sbiCandidates) {
    try {
      const res = await fetch(u, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.sbimf.com/'
        }
      });
      console.log(`${u}: status=${res.status}, length=${res.headers.get('content-length')}`);
    } catch(e) {
      console.log(`${u}: err=${e.message}`);
    }
  }

  console.log('\nTesting HDFC GET:');
  const hdfcUrls = [
    'https://files.hdfcfund.com/s3fs-public/2025-11/HDFC%20Mid%20Cap%20Fund-SID.pdf',
    'https://files.hdfcfund.com/s3fs-public/2023-04/SCHEME%20INFORMATION%20DOCUMENT%20HDFC%20Top%20100%20Fund.pdf'
  ];
  for (const u of hdfcUrls) {
    try {
      const res = await fetch(u, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://www.hdfcfund.com/'
        }
      });
      console.log(`${u}: status=${res.status}, length=${res.headers.get('content-length')}`);
    } catch(e) {
      console.log(`${u}: err=${e.message}`);
    }
  }
}

testSbiAndHdfc();
