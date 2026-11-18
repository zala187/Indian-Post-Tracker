const u = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGOJMQbHq3wrWIVMyxul_csU3nzMTPn2L_1UUuBW6zHOx_iahOxL9qO44DjPWx_wa13pDkguZZqIbP2E4bl4WM8MRl7yoEA9-Ri2g3EQeN95WS8Q8DqBj5scdJD4iiDKZUtOvyebqrgsLRes6OwcHILBj36Aa6AgPYaxzCnUxYRlC2iQFUKMXYKh_C_Ft2Hdq6IFkev7b80ZAJ84cx-PtwadHUPDp1rQ80PjPp60GFaElj4hYGDs4QfYyiIN3EZ5IQ=';

async function resolve() {
  const res = await fetch(u, { method: 'HEAD', redirect: 'follow' });
  console.log('Resolved Motilal URL:', res.url);
}
resolve();
