const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "frontend", "src", "App.jsx");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== App.jsx Hash/Route Search ===");
lines.forEach((line, idx) => {
  if (line.includes("hash") || line.includes("window.location") || line.includes("SuperadminPortal") || line.includes("AdminPortal")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
