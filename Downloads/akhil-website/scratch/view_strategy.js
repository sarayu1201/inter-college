const fs = require("fs");
const path = require("path");

const strategiesDir = path.join(__dirname, "..", "hi-hello", "backend", "strategies");
const files = fs.readdirSync(strategiesDir).filter(f => f.endsWith(".py"));

console.log("Strategies files:", files);

files.forEach(filename => {
  const filePath = path.join(strategiesDir, filename);
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  
  const keywords = ["gemini", "google", "ai", "model", "api_key", "llm", "prompt", "chat", "generative"];
  keywords.forEach(kw => {
    lines.forEach((line, idx) => {
      if (line.toLowerCase().includes(kw)) {
        console.log(`[${filename}] Line ${idx + 1}: ${line.trim()}`);
      }
    });
  });
});
