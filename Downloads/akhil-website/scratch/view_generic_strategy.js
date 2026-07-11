const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "strategies", "generic_strategy.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== generic_strategy.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("def ") || line.includes("pattern") || line.includes("split") || line.includes("regex")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
