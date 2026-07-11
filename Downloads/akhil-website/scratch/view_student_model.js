const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== Student Schema Search ===");
lines.forEach((line, idx) => {
  if (line.includes("Student =") || line.includes("new Schema") || line.includes("mongoose.model")) {
    if (line.length < 150) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
