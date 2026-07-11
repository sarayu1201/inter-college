const nodemailer = require("nodemailer");
require("dotenv").config();

console.log("Testing SMTP on port 465...");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // SSL/TLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

transporter.sendMail({
  from: `"KR Academy" <${process.env.SMTP_USER}>`,
  to: "test@example.com",
  subject: "SMTP Port 465 SSL Test",
  text: "This is a test email to verify SMTP configuration on port 465."
}).then(info => {
  console.log("SUCCESS on port 465! Message sent:", info.messageId);
  process.exit(0);
}).catch(err => {
  console.error("FAILED on port 465! SMTP error:", err);
  process.exit(1);
});
