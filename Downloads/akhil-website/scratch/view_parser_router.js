const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "multi_exam_parser.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== multi_exam_parser.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("def ") || line.includes("import ") || line.includes("parse") || line.includes("main") || line.includes("v2") || line.includes("v1")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
