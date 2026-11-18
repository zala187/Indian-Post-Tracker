async function checkEdelweissRedirect() {
  const redirectUrl = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGEAH1BjUE9DTuJBiQBZlX6mDFob_XYp3vGAOmS2HzfocafYUX3JyyyFB9tWwIBq0QfVU8iHXiuawYnxxPPkcI0duR-tFVeMozgz_5iVoalXknpz3k9esjChXJ2GItQiu0B9Ox5yMnUrRySpOit96KVxwUiJzKXN20aPJj4vY8nJLzTkmX_EX-qgNFtURc1Z04gQds02iT_uhwaeywzCxLeKPnNsufXesc9Of8sMa6y0-TBK6Gq4XY2mLn7u2-P6Cxr3T7oC8sxuxqn3iV6lkS2USNchC6S';
  const r = await fetch(redirectUrl, { method: 'HEAD', redirect: 'manual' });
  console.log('Status:', r.status);
  console.log('Location:', r.headers.get('location'));
}

checkEdelweissRedirect().catch(console.error);
