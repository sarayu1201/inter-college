const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "models.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== models.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("class ") || line.includes("PageLayout") || line.includes("ParsedQuestion")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
