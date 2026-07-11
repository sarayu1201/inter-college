const fs = require("fs");
const path = require("path");

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (file === "models.py") {
      console.log("Found models.py at:", fullPath);
    }
  }
}

console.log("Searching for models.py under hi-hello/backend...");
walkDir(path.join(__dirname, "..", "hi-hello", "backend"));
