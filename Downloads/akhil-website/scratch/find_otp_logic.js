const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "hi-hello", "backend", "server.js");
const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");

console.log("=== Node Mailer & OTP Logic ===");
lines.forEach((line, idx) => {
  if (line.includes("transporter.sendMail") || line.includes("sendMail") || line.includes("requiresOtp") || line.includes("nodemailer") || line.includes("otp")) {
    if (line.length < 200) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
