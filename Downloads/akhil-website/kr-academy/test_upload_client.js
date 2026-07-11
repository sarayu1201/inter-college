const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const mongoUri = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0";

// Define inline schema to match server.js User model
const userSchema = new mongoose.Schema({
  email: String,
  role: String,
  sessionToken: String,
  sessionExpiresAt: Date
});

const User = mongoose.model("User", userSchema, "users");

async function main() {
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  // Find or create admin user
  let admin = await User.findOne({ role: "admin" });
  if (!admin) {
    admin = await User.findOne({ email: "admin@kr-academy.in" });
  }
  if (!admin) {
    admin = new User({
      email: "admin@kr-academy.in",
      role: "admin"
    });
  }
  admin.sessionToken = "TEST_ADMIN_TOKEN";
  admin.sessionExpiresAt = new Date(Date.now() + 24 * 3600 * 1000);
  await admin.save();
  console.log("Configured admin user with session token: TEST_ADMIN_TOKEN");

  // Construct global FormData
  const form = new FormData();
  form.append("exam_type", "SSC");
  form.append("paper_name", "SSC CGL");
  
  const samplePdfPath = path.join(__dirname, "unprocessed_inputs", "ssc-pdf-backup", "SSC-CGL-Tier-2-2nd-March-2023 (1).pdf");
  const fileBuffer = fs.readFileSync(samplePdfPath);
  const fileBlob = new Blob([fileBuffer], { type: "application/pdf" });
  form.append("files", fileBlob, "SSC-CGL-Tier-2-2nd-March-2023 (1).pdf");

  console.log("Sending POST request to http://localhost:5000/api/papers/upload...");
  try {
    const response = await fetch("http://localhost:5000/api/papers/upload", {
      method: "POST",
      body: form,
      headers: {
        "x-auth-token": "TEST_ADMIN_TOKEN"
      }
    });
    console.log("Response status:", response.status);
    const data = await response.json();
    console.log("Response data header:", {
      success: data.success,
      message: data.message,
      total_parsed: data.total_parsed,
      auto_accepted: data.auto_accepted,
      needs_review: data.needs_review,
      failed_files: data.failed_files,
      purged_old: data.purged_old
    });
  } catch (err) {
    console.error("POST request failed:", err.message);
  }

  await mongoose.disconnect();
}

main().catch(console.error);
