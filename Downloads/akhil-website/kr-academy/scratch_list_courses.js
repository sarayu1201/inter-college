require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const { Course } = require("./models");

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const courses = await Course.find({}, "title category price mrp duration").sort({ category: 1, title: 1 });
    console.log(`Successfully fetched ${courses.length} courses from database.`);
    
    // Group by category
    const grouped = {};
    courses.forEach(c => {
      if (!grouped[c.category]) grouped[c.category] = [];
      grouped[c.category].push(c);
    });

    console.log('--- GROUPED COURSES ---');
    for (const [cat, list] of Object.entries(grouped)) {
      console.log(`\nCategory: [${cat}] (${list.length} courses)`);
      list.forEach((c, i) => {
        console.log(`  ${i + 1}. ${c.title} (Price: ₹${c.price}, Validity: ${c.duration})`);
      });
    }
    
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("Connection error:", err);
    process.exit(1);
  });
