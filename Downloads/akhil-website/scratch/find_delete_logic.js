const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== Admin / Superadmin Deletion Logic ===");
lines.forEach((line, idx) => {
  if (line.includes("revoke") || line.includes("delete") || line.includes("superadmin") || line.includes("privileges")) {
    if (line.length < 200) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
