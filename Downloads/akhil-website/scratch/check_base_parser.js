const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "strategies", "base.py");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

lines.forEach((line, idx) => {
  if (line.includes("def get_capabilities") || line.includes("capabilities")) {
    console.log(`Line ${idx + 1}: ${line.strip ? line.strip() : line.trim()}`);
  }
});
