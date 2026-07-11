const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "strategies", "base.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== base.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("def safe_match") || line.includes("safe_match")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
