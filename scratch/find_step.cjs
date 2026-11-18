const fs = require('fs');

const content = fs.readFileSync('C:\\Users\\zalam\\.gemini\\antigravity\\brain\\6acf5eae-a9e9-4570-b3cb-acb512592926\\.system_generated\\logs\\transcript.jsonl', 'utf8');
const lines = content.trim().split('\n');

for (let i = lines.length - 1; i >= 0; i--) {
  const obj = JSON.parse(lines[i]);
  if (obj.step_index === 2960 || (obj.source === 'MODEL' && obj.type === 'PLANNER_RESPONSE')) {
    console.log(`Step ${obj.step_index}, output_tokens: ${obj.output_tokens}, created_at: ${obj.created_at}`);
    // Check if step_index < 2961 (before user request at 2961)
    if (obj.step_index < 2961) {
      console.log('Target model step before user request:', obj.step_index);
      break;
    }
  }
}
