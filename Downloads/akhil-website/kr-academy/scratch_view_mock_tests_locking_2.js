const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\LENOVO\\Downloads\\akhil-website\\kr-academy\\src\\pages\\MockTests.jsx', 'utf8');

const lines = content.split('\n');
console.log('--- MockTests.jsx lines 915 to 965 ---');
for (let i = 914; i < Math.min(965, lines.length); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
