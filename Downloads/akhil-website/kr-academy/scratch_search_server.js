const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\LENOVO\\Downloads\\akhil-website\\kr-academy\\server.js', 'utf8');

const lines = content.split('\n');
console.log('--- server.js unlockedCourses search ---');
lines.forEach((line, idx) => {
  if (line.includes('unlockedCourses')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
