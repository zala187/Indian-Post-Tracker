const fs = require('fs');
const path = require('path');

const prismaSchemaPath = path.resolve('backend/prisma/schema.prisma');
console.log('Reading prisma schema from:', prismaSchemaPath);
if (fs.existsSync(prismaSchemaPath)) {
  const content = fs.readFileSync(prismaSchemaPath, 'utf8');
  console.log('Schema lines:', content.split('\n').length);
  // Look for model MutualFund and model Amc
  const lines = content.split('\n');
  let inModel = false;
  let modelName = '';
  for (const l of lines) {
    if (l.trim().startsWith('model ')) {
      inModel = true;
      modelName = l.trim();
      console.log(`\n=== ${modelName} ===`);
    } else if (inModel && l.trim() === '}') {
      inModel = false;
    } else if (inModel) {
      if (modelName.includes('MutualFund') || modelName.includes('Amc')) {
        console.log(' ', l.trim());
      }
    }
  }
} else {
  console.log('schema.prisma does not exist at this path');
}
