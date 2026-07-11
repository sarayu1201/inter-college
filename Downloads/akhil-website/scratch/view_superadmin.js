const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "frontend", "src", "pages", "SuperadminPortal.jsx");
if (!fs.existsSync(filePath)) {
  console.log("SuperadminPortal.jsx does not exist!");
  process.exit(0);
}
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== SuperadminPortal.jsx Search ===");
lines.forEach((line, idx) => {
  if (line.includes("delete") || line.includes("revoke") || line.includes("fetch") || line.includes("superadmin")) {
    if (line.length < 200) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
