const nodemailer = require("nodemailer");
require("dotenv").config();

console.log("SMTP User:", process.env.SMTP_USER);
console.log("SMTP Pass length:", process.env.SMTP_PASS ? process.env.SMTP_PASS.length : 0);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false, // Port 587 uses STARTTLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

transporter.sendMail({
  from: `"KR Academy" <${process.env.SMTP_USER}>`,
  to: "test@example.com",
  subject: "SMTP Test Connection",
  text: "This is a test email to verify SMTP configuration."
}).then(info => {
  console.log("SUCCESS! Message sent:", info.messageId);
  process.exit(0);
}).catch(err => {
  console.error("FAILED! SMTP error:", err);
  process.exit(1);
});
