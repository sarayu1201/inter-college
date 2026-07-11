const mongoose = require('mongoose');
require('dotenv').config();
const { Course } = require('./models');

async function check() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/kr-academy";
    await mongoose.connect(mongoUri);
    const categories = await Course.distinct('category');
    console.log("Unique course categories in DB:", categories);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
