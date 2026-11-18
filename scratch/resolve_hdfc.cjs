const u1 = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQElElBgAdSSXg-ZPcoMMfqQ32AImuz-x1tRdLGcdhMKlwbNeE1hG4TiHq24Vp3MRTHa65KowzZ5QM65-ctAQ1rHLWSYO6VCeUh65yqBh5hJdWPjdVYSH-IR8igS76-6RSUrPt8WpSbNQdCT2EQ_RK4RAY0_GNaYGwBZB71F7ndotb02G1cJnAIe9VXTwSpI5l35_RySMeP2ggRIiKjA3ZJHVvM9GCYGXA==';
const u2 = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGz3Ixv3YYXA908X6Yhx0ZIRkK1qQO_NOrOdPRZqq-AS9IgJ_SUPhosH2GKsKPyI1pQNa45u9J6at9ZYri2nzRoi_Zl7GW-cRO_lroHi8GVRsdcYjiR64aHrl0U6hwbWBtJv6sx7leLw0kvvLpPWOWRXTXrGQsGpIkxeCEJlGbKtjV7VeL1ME-4Hu3CjKv8OPSHXh59qYsQJH3lqPMBbO8y5TH3Qi10cyeab-GERg==';

async function resolveHdfc() {
  for (const [name, u] of [['HDFC Top 100 1', u1], ['HDFC Top 100 2', u2]]) {
    try {
      const res = await fetch(u, { method: 'HEAD', redirect: 'follow' });
      console.log(`${name}: ${res.url}`);
    } catch(e) {
      console.log(`${name}: ${e.message}`);
    }
  }
}
resolveHdfc();
