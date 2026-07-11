const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== getCurrentUser Search ===");
lines.forEach((line, idx) => {
  if (line.includes("getCurrentUser") || line.includes("function getCurrentUser")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
