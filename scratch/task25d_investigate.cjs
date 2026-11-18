const fs = require('fs');

const transcript = fs.readFileSync('C:/Users/zalam/.gemini/antigravity/brain/6acf5eae-a9e9-4570-b3cb-acb512592926/.system_generated/logs/transcript.jsonl', 'utf8').split('\n');

for (let i = 0; i < transcript.length; i++) {
  const line = transcript[i];
  if (line.includes('102756')) {
    try {
      const obj = JSON.parse(line);
      console.log(`Step ${obj.step_index} (${obj.type}, ${obj.source}):`);
      if (obj.content) {
        const idx = obj.content.indexOf('102756');
        console.log(obj.content.slice(Math.max(0, idx - 100), Math.min(obj.content.length, idx + 300)));
      }
    } catch (e) {}
  }
}
