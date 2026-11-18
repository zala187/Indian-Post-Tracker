const https = require('https');

const redirectUrl = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH8Hy6vipHaogOQdLyiVncqdPckxoLpyNu9kmm8HP2GRohcBE744du-PkBMNPpXn4u_LakeISD-zIztTM_1nPYX4tVXq1uYONtJIBAjxyF1YHWXX0QTFYsWjWdCPubkiwyYzyL7mJp1gAnHgA_ZDeMoKxifvJKUJn--Q2GEBgsGumQWUKNDMAclkvvM7q6sb8VksS4lulHHm3SbFCwKcqS8FceqGsFXPZ8=';

https.get(redirectUrl, (res) => {
  console.log('Status code:', res.statusCode);
  console.log('Location:', res.headers.location);
}).on('error', (e) => {
  console.error(e);
});
