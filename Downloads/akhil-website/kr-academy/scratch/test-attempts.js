const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });
const { Attempt } = require("../models");

async function checkAttempts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const attempts = await Attempt.find({}).lean();
    console.log(`Total attempts found: ${attempts.length}`);

    let malformedCount = 0;
    for (const a of attempts) {
      if (a.score === undefined || a.score === null || isNaN(a.score)) {
        console.warn("Attempt has invalid score:", a);
        malformedCount++;
      }
      if (!a.email) {
        console.warn("Attempt has no email:", a);
        malformedCount++;
      }
    }
    console.log(`Malformed attempts check complete. Total malformed: ${malformedCount}`);
  } catch (err) {
    console.error("Error checking attempts:", err);
  } finally {
    await mongoose.disconnect();
  }
}

checkAttempts();
