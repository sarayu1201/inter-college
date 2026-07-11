const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

// Import models
const models = require("../models");
// Let's check server.js implementation to see how models are exported/imported
// Wait, server.js imports models.js using: const { User, Attempt } = require("./models");
// Let's verify and load correctly.
const { User, Attempt } = require("../models");

async function run() {
  console.log("Connecting to MongoDB:", process.env.MONGODB_URI);
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected successfully!");

    console.log("Fetching all users...");
    const allUsers = await User.find({}).lean();
    console.log(`Found ${allUsers.length} total users.`);

    const studentsList = [];
    const adminsList = [];

    for (const u of allUsers) {
      if (!u.email) {
        console.warn(`User with ID ${u._id} has no email!`, u);
        continue;
      }
      const isSuper = u.email.toLowerCase().includes("superadmin");
      if (isSuper) {
        console.log(`Skipping superadmin: ${u.email}`);
        continue;
      }

      const isAdminUser = u.email.toLowerCase().includes("admin");
      
      console.log(`Fetching attempts for: ${u.email}`);
      const attempts = await Attempt.find({ email: u.email }).lean();
      const avgScore = attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
        : 0;

      const userObject = {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        attemptsCount: attempts.length,
        avgScore,
        created_at: u.created_at || new Date()
      };

      if (isAdminUser) {
        adminsList.push(userObject);
      } else {
        studentsList.push(userObject);
      }
    }

    console.log(`Done! Students: ${studentsList.length}, Admins: ${adminsList.length}`);
  } catch (err) {
    console.error("Error during execution:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected.");
  }
}

run();
