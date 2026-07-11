const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "multi_exam_parser_v2.py");
if (!fs.existsSync(filePath)) {
  console.log("File does not exist!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log(`Total lines: ${lines.length}`);

const keywords = ["docx", "pdf", "parse_pdf", "parse", "file", "ext", "engine"];
keywords.forEach(kw => {
  console.log(`Keyword: "${kw}"`);
  lines.forEach((line, idx) => {
    if (line.toLowerCase().includes(kw)) {
      console.log(`  Line ${idx + 1}: ${line.trim()}`);
    }
  });
});
