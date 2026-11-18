const https = require('https');

const urls = [
  { name: 'Tata Quant Merger', url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFX3DkNWY2feI9yJ6B3qeLdSdTTTcO-NwTkzLwW4725GO8jZT9ifAih5adiRo8UbRPPS7GYKMGKwSUE-AUJMcRjlqbz-ctz1k5yGYCSTavRhjINfhvsaUW-8mWarbqKbboT9kiIUopV-dv1qgIwMCWkjc7ISGTtip8DCzC4nfr8FjnSdygerixkQkAA0pBEc6c5LxFQAp9O' },
  { name: 'Tata Pharma BM Revision', url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE2h9HWy2SLjtrGox-2io-oAHcw1nDE5NMCqq_uCxXZ6lt1bnYdN3H_K-vx_yVjP6qDuz3q6cGxCxmDOO1jjLshJTa5CmWJFWLeoFwUHAlwE2SEA8-BIHnGgLquFpVfPi7HQ6dMaMprtbAcfPxQjQLbAyQLelgE3QgTFVVXAifaQmd4PPJ0GPvUKodqTNeS3SSRLeVUXSCdTPWe' }
];

for (const item of urls) {
  https.get(item.url, (res) => {
    console.log(`[${item.name}] Status: ${res.statusCode} | Location: ${res.headers.location}`);
  }).on('error', (e) => console.error(item.name, e));
}
