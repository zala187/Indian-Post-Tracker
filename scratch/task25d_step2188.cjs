const fs = require('fs');
const readline = require('readline');

async function findInStep2188() {
  const rl = readline.createInterface({
    input: fs.createReadStream('C:/Users/zalam/.gemini/antigravity/brain/6acf5eae-a9e9-4570-b3cb-acb512592926/.system_generated/logs/transcript_full.jsonl')
  });

  for await (const line of rl) {
    if (line.includes('"step_index":2188')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      console.log('Step 2188 content length:', content.length);
      const sbiIdx = content.indexOf('SBI Companion Alignment');
      if (sbiIdx !== -1) {
        console.log(content.slice(sbiIdx, sbiIdx + 2000));
      } else {
        const sbiIdx2 = content.indexOf('102756');
        console.log('102756 index:', sbiIdx2);
        if (sbiIdx2 !== -1) {
          console.log(content.slice(sbiIdx2 - 100, sbiIdx2 + 400));
        }
      }
      break;
    }
  }
}

findInStep2188().catch(console.error);
