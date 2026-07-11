const fs = require("fs");
const path = require("path");

const scrapersDir = path.join(__dirname, "..", "hi-hello", "backend", "scrapers");
const files = fs.readdirSync(scrapersDir).filter(f => f.endsWith(".js"));

console.log("Scrapers JS files:", files);

files.forEach(filename => {
  const filePath = path.join(scrapersDir, filename);
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  
  const keywords = ["axios", "fetch", "https", "request", "certificate", "reject", "agent"];
  keywords.forEach(kw => {
    lines.forEach((line, idx) => {
      if (line.toLowerCase().includes(kw)) {
        console.log(`[${filename}] Line ${idx + 1}: ${line.trim()}`);
      }
    });
  });
});
