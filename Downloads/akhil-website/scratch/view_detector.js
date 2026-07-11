const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "engines", "publisher_detector.py");
if (!fs.existsSync(filePath)) {
  console.log("File not found!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== publisher_detector.py Search ===");
lines.forEach((line, idx) => {
  if (line.includes("adda247") || line.includes("cracku") || line.includes("ssc") || line.includes("rrb") || line.includes("generic") || line.includes("detect")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
