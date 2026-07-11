const fs = require("fs");
const path = require("path");

const serverPath = path.join(__dirname, "..", "server.js");
const lines = fs.readFileSync(serverPath, "utf8").split("\n");

console.log("Searching for 'multi_exam_parser' in server.js...");
lines.forEach((line, idx) => {
  if (line.includes("multi_exam_parser")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
