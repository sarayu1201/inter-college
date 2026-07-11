const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\LENOVO\\Downloads\\akhil-website\\kr-academy\\src\\pages\\MockTests.jsx', 'utf8');

const lines = content.split('\n');
console.log('--- MockTests.jsx last 150 lines ---');
for (let i = Math.max(0, lines.length - 150); i < lines.length; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
