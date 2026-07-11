require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const nodemailer = require("nodemailer");

console.log("SMTP_USER:", process.env.SMTP_USER);
console.log("SMTP_HOST:", process.env.SMTP_HOST);
console.log("SMTP_PORT:", process.env.SMTP_PORT);
console.log("SMTP_SECURE:", process.env.SMTP_SECURE);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const mailOptions = {
  from: `"KR Academy Support" <${process.env.SMTP_USER}>`,
  to: "allampallisarayu64@gmail.com",
  subject: "KR Academy SMTP Test Mail",
  text: "This is a test email from KR Academy to verify real SMTP configuration."
};

transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    console.error("SMTP Test Error:", error);
  } else {
    console.log("SMTP Test Success! Email sent:", info.messageId);
  }
});
