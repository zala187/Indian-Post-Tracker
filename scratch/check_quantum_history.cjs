const fs = require('fs');

const transcript = fs.readFileSync('C:/Users/zalam/.gemini/antigravity/brain/6acf5eae-a9e9-4570-b3cb-acb512592926/.system_generated/logs/transcript.jsonl', 'utf8').split('\n');

for (let i = 0; i < transcript.length; i++) {
  const line = transcript[i];
  if (line.includes('21_quantum_all_schemes_2026_10.xlsx') || line.includes('Quantum-Monthly-Portfolio')) {
    try {
      const obj = JSON.parse(line);
      console.log(`Step ${obj.step_index}: (${obj.type})`);
      if (obj.content) {
        const idx = Math.max(obj.content.indexOf('21_quantum'), obj.content.indexOf('Quantum-Monthly'));
        console.log(obj.content.slice(Math.max(0, idx - 80), Math.min(obj.content.length, idx + 250)));
      }
    } catch (e) {}
  }
}
