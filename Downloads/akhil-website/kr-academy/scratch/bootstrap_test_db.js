const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

async function bootstrap() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB.");

  // Import models
  const { User, Question } = require("../models");

  // 1. Create admin user if not exists
  let admin = await User.findOne({ email: "admin@kr-academy.in" });
  if (!admin) {
    admin = new User({
      name: "Test Admin",
      email: "admin@kr-academy.in",
      role: "admin",
      phone: "9876543210",
      verified: true
    });
    await admin.save();
    console.log("Created test admin user: admin@kr-academy.in");
  } else {
    admin.role = "admin";
    await admin.save();
    console.log("Verified admin@kr-academy.in role is admin.");
  }

  // 2. Clear any existing review questions and insert a fresh one
  await Question.deleteMany({ source_pdf: "mock_test_temp.pdf" });
  
  const testQ = new Question({
    category: "SSC Exams",
    section: "Quantitative Aptitude",
    q: "What is the value of 5 + 5?",
    options: [
      { id: "a", text: "8" },
      { id: "b", text: "10" },
      { id: "c", text: "12" },
      { id: "d", text: "15" }
    ],
    correct: 1,
    correct_letter: "B",
    explanation: "5 + 5 = 10",
    exam_type: "SSC_CGL",
    paper_name: "SSC CGL Tier 2 March 2023",
    question_number: 1,
    source_file: "mock_test_temp.pdf",
    source_pdf: "mock_test_temp.pdf",
    source_pdf_path: "/api/uploads/papers/mock_test_temp.pdf",
    page_number: 2,
    parser_version: "V2.0.0",
    parser_strategy: "SscStrategy",
    confidence_score: 85,
    is_mock_eligible: false,
    status: "needs_review",
    review_reasons: ["low_confidence"],
    review_question_text: false,
    review_options: false,
    review_answer_key: false,
    content_hash: "abcd1234efgh5678"
  });

  await testQ.save();
  console.log("Inserted mock review question successfully: ", testQ._id);

  // Close connection
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}

bootstrap().catch(err => {
  console.error("Bootstrap error:", err);
  process.exit(1);
});
