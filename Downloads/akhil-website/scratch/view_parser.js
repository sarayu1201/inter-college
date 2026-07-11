const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "multi_exam_parser.py");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log(`Total lines: ${lines.length}`);

const keywords = ["gemini", "api_key", "parse", "process", "docx", "v2", "openai", "vertex"];
keywords.forEach(kw => {
  console.log(`Keyword: "${kw}"`);
  lines.forEach((line, idx) => {
    if (line.toLowerCase().includes(kw)) {
      console.log(`  Line ${idx + 1}: ${line.trim()}`);
    }
  });
});
