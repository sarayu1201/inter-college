const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log("Connected to MongoDB");
  
  const UserSchema = new mongoose.Schema({}, { strict: false });
  const Question = mongoose.model("Question", UserSchema);
  
  const questions = await Question.find({}).limit(3);
  console.log("Questions in DB:");
  questions.forEach(q => {
    console.log(JSON.stringify(q, null, 2));
  });
  
  process.exit(0);
}).catch(err => {
  console.error("MongoDB error:", err);
  process.exit(1);
});
