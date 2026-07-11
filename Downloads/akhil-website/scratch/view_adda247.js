const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "strategies", "adda247_strategy.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== adda247_strategy.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("def parse") || line.includes("safe_match") || line.includes("match") || line.includes("search")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
