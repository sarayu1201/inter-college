const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "frontend", "src", "App.jsx");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("Searching App.jsx lines:");
lines.forEach((line, idx) => {
  if (line.includes("handleAuthSubmit") || line.includes("handleOtpVerify") || line.includes("onSubmit") || line.includes("auth-submit-btn")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
