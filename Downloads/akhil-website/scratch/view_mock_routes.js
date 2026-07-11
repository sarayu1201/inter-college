const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("Searching for mock/test display filters:");
lines.forEach((line, idx) => {
  if (line.includes("is_mock_eligible") || line.includes("/api/mock-tests") || line.includes("needs_review")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
