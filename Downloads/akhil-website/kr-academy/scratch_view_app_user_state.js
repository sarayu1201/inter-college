const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\LENOVO\\Downloads\\akhil-website\\kr-academy\\src\\App.jsx', 'utf8');

const lines = content.split('\n');
console.log('--- App.jsx user state and route rendering ---');
lines.forEach((line, idx) => {
  if (line.includes('const [user') || line.includes('setUser') || line.includes('<MockTests') || line.includes('MockTests')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    for (let i = Math.max(0, idx - 2); i < Math.min(lines.length, idx + 10); i++) {
      console.log(`  ${i + 1}: ${lines[i]}`);
    }
  }
});
