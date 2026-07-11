const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "strategies", "factory.py");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== factory.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("sbi") || line.includes("bank") || line.includes("Generic") || line.includes("detect") || line.includes("get_parser")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
