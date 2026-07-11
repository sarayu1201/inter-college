const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== archiveUploadedFiles Search ===");
lines.forEach((line, idx) => {
  if (line.includes("archiveUploadedFiles") || line.includes("function archiveUploadedFiles")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
