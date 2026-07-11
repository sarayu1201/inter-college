const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== /api/users/profile Search ===");
lines.forEach((line, idx) => {
  if (line.includes("/api/users/profile")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
