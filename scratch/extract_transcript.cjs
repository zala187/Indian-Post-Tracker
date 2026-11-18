const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: fs.createReadStream('C:\\Users\\zalam\\.gemini\\antigravity\\brain\\6acf5eae-a9e9-4570-b3cb-acb512592926\\.system_generated\\logs\\transcript_full.jsonl'),
  crlfDelay: Infinity
});

let targetContent = null;
rl.on('line', (line) => {
  if (line.includes('TASK 25H') && line.includes('USER_INPUT')) {
    targetContent = '';
  }
  if (targetContent !== null && line.includes('"type":"PLANNER_RESPONSE"')) {
    try {
      const obj = JSON.parse(line);
      if (obj.content && obj.content.length > 500) {
        targetContent = obj.content;
      }
    } catch (e) {}
  }
});

rl.on('close', () => {
  if (targetContent) {
    fs.writeFileSync('scratch/last_model_reply.txt', targetContent);
    console.log('Saved last model reply (' + targetContent.length + ' chars)');
  } else {
    console.log('Not found');
  }
});
