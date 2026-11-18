const axios = require('axios');

async function probeSources() {
  console.log('Testing RupeeVest / Moneycontrol / AMFI endpoints...');
  
  // Test RupeeVest API
  try {
    const res = await axios.get('https://www.rupeevest.com/Services/GetSchemeDetails?schemeCode=122639', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000
    });
    console.log(`RupeeVest status: ${res.status}`);
  } catch (e) {
    console.log(`RupeeVest: ${e.message}`);
  }

  // Test Moneycontrol
  try {
    const res = await axios.get('https://www.moneycontrol.com/mf/mf_info/overview.php?im_incode=MPP001', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000
    });
    console.log(`Moneycontrol status: ${res.status}`);
  } catch (e) {
    console.log(`Moneycontrol: ${e.message}`);
  }

  // Test MF API (open source Indian Mutual Fund API: api.mfapi.in)
  try {
    const res = await axios.get('https://api.mfapi.in/mf/122639', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000
    });
    console.log(`MFAPI status: ${res.status}, meta:`, res.data?.meta);
  } catch (e) {
    console.log(`MFAPI: ${e.message}`);
  }
}

probeSources();
