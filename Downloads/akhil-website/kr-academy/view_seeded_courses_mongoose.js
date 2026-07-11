const mongoose = require('mongoose');

async function run() {
  try {
    await mongoose.connect('mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0');
    
    const CourseSchema = new mongoose.Schema({
      id: String,
      title: String,
      category: String
    });
    
    const Course = mongoose.model('Course', CourseSchema);
    const courses = await Course.find({}, { title: 1, category: 1 });
    console.log(`Found ${courses.length} courses:`);
    courses.forEach(c => {
      console.log(`- ${c.title} (${c.category})`);
    });
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await mongoose.connection.close();
  }
}

run();
