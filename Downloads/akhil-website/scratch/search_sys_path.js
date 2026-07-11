const fs = require("fs");
const path = require("path");

function searchFile(filePath, name) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    if (line.includes("sys.path") || line.includes("models")) {
      console.log(`[${name}] Line ${idx + 1}: ${line.trim()}`);
    }
  });
}

searchFile(path.join(__dirname, "..", "hi-hello", "backend", "multi_exam_parser_v2.py"), "multi_exam_parser_v2.py");
searchFile(path.join(__dirname, "..", "hi-hello", "backend", "multi_exam_parser.py"), "multi_exam_parser.py");
