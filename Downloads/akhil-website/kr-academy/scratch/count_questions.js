const mongoose = require("mongoose");
require("dotenv").config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log("Connected to MongoDB");
  
  // Define Question schema
  const QuestionSchema = new mongoose.Schema({
    question_number: Number,
    question_text: String,
    exam_type: String,
    sub_type: String
  }, { strict: false });
  
  const Question = mongoose.model("Question", QuestionSchema);
  
  const count = await Question.countDocuments({});
  console.log(`Total questions in MongoDB: ${count}`);
  
  if (count > 0) {
    const aggregation = await Question.aggregate([
      { $group: { _id: { exam_type: "$exam_type", sub_type: "$sub_type" }, count: { $sum: 1 } } }
    ]);
    console.log("Questions grouped by exam_type and sub_type:");
    aggregation.forEach(res => {
      console.log(`Exam: ${res._id.exam_type}, Sub: ${res._id.sub_type} -> Count: ${res.count}`);
    });
  }
  
  process.exit(0);
}).catch(err => {
  console.error("MongoDB error:", err);
  process.exit(1);
});
