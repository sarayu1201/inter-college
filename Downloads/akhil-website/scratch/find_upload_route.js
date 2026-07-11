const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== server.js Upload/Parse Route Search ===");
lines.forEach((line, idx) => {
  if (line.includes("upload") || line.includes("parse") || line.includes("Paper") || line.includes("exec") || line.includes("spawn")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
