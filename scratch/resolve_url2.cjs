const url2 = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFaalLp793CTTbGeisfYdAlqsqj3wi-dOBpy-_nq8ZSSJHDVXjgM32r5Ca9hbq0aK6FAv05yY7mxU9w5TWrWluQV564Miei_DgG-B_BNUPm_EGl37Etc0_sSt_4LdLJkG-nwA9b-vpjnRRUaBTEC0UP8Z5tt98xMeZd5oBduufUBp1zRhz94HJDBJkn362Z0iYN7NwtLts8haKzNrMeQr-qD370pkr1';

async function resolveUrl2() {
  try {
    const res = await fetch(url2, { method: 'HEAD', redirect: 'follow' });
    console.log('Final URL 2:', res.url);
  } catch (e) {
    console.error(e.message);
  }
}
resolveUrl2();
