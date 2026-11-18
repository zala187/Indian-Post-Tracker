const path = require('path');
const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const { buildApp } = require(path.resolve(__dirname, '../backend/src/app.js'));

async function main() {
  const app = await buildApp({ logger: false });

  // 1. Search by ISIN
  const searchRes = await app.inject({
    method: 'GET',
    url: '/api/funds?search=INF204KB1XN0'
  });
  console.log('Search HTTP Status:', searchRes.statusCode);
  const searchBody = JSON.parse(searchRes.body);
  console.log('Search Count:', searchBody.data?.length);
  console.log('Search Schemes:', searchBody.data?.map(d => ({ code: d.schemeCode, name: d.schemeName, isin: d.isin })));

  // 2. Fund Detail 142916
  const detailRes1 = await app.inject({
    method: 'GET',
    url: '/api/funds/142916'
  });
  console.log('\nDetail 142916 HTTP Status:', detailRes1.statusCode);
  const detailBody1 = JSON.parse(detailRes1.body);
  console.log('Detail 142916:', {
    success: detailBody1.success,
    id: detailBody1.data?.id,
    schemeCode: detailBody1.data?.schemeCode,
    schemeCodeType: typeof detailBody1.data?.schemeCode,
    isin: detailBody1.data?.isin,
    isinType: typeof detailBody1.data?.isin,
    name: detailBody1.data?.schemeName
  });

  // 3. Fund Detail 143451
  const detailRes2 = await app.inject({
    method: 'GET',
    url: '/api/funds/143451'
  });
  console.log('\nDetail 143451 HTTP Status:', detailRes2.statusCode);
  const detailBody2 = JSON.parse(detailRes2.body);
  console.log('Detail 143451:', {
    success: detailBody2.success,
    id: detailBody2.data?.id,
    schemeCode: detailBody2.data?.schemeCode,
    isin: detailBody2.data?.isin,
    name: detailBody2.data?.schemeName
  });
}

main().catch(console.error);
