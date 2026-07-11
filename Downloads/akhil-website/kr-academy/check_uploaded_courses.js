const fs = require('fs');
const path = require('path');

const outputDir = path.join(__dirname, '..', 'exam_parser', 'output_json');

if (!fs.existsSync(outputDir)) {
  console.log("No JSON outputs found.");
  process.exit(0);
}

const files = fs.readdirSync(outputDir);
const coursesMap = {};

files.forEach(file => {
  if (file.endsWith('.json')) {
    const filePath = path.join(outputDir, file);
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      if (parsed && Array.isArray(parsed.questions)) {
        parsed.questions.forEach(q => {
          const key = q.sub_type || "Unknown";
          const examType = q.exam_type || "Unknown";
          if (!coursesMap[key]) {
            coursesMap[key] = {
              examType: examType,
              questionCount: 0,
              files: new Set()
            };
          }
          coursesMap[key].questionCount++;
          coursesMap[key].files.add(file);
        });
      }
    } catch (e) {
      // ignore
    }
  }
});

console.log(`Found ${Object.keys(coursesMap).length} courses with uploaded PDFs:`);
Object.keys(coursesMap).forEach(course => {
  const info = coursesMap[course];
  console.log(`- ${course} (Category: ${info.examType}) - ${info.questionCount} questions parsed from ${info.files.size} document(s)`);
});
