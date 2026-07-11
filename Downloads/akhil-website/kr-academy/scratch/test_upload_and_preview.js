const axios = require("axios");

const BACKEND_URL = "http://localhost:5000";

async function runTest() {
  console.log("=== STEP 1: Admin Login ===");
  const loginRes = await axios.post(`${BACKEND_URL}/api/auth/admin-login`, {
    email: "admin@kr-academy.in",
    password: "admin"
  });
  const token = loginRes.data.token;
  console.log("Login Successful! Token:", token);

  console.log("=== STEP 2: Fetch Questions from Review Queue ===");
  const reviewRes = await axios.get(`${BACKEND_URL}/api/review?paper_name=SSC%20CGL%20Tier-2%20Special&limit=5`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const questions = reviewRes.data.questions;
  console.log(`Found ${questions.length} questions in review queue.`);
  if (questions.length === 0) {
    throw new Error("No questions found in review queue for paper: SSC CGL Tier-2 Special!");
  }

  const targetPath = questions[0].source_pdf_path;
  console.log("Target PDF path from MongoDB:", targetPath);

  console.log("=== STEP 3: Request PDF Preview URL with Query Token (Simulator) ===");
  const previewUrl = `${BACKEND_URL}${targetPath}?token=${token}`;
  console.log("Requesting:", previewUrl);

  try {
    const previewRes = await axios.get(previewUrl);
    console.log("Preview Fetch Status Code:", previewRes.status);
    console.log("Content-Type served:", previewRes.headers["content-type"]);
    console.log("Content-Length:", previewRes.headers["content-length"]);
    if (previewRes.status === 200 && previewRes.headers["content-type"] === "application/pdf") {
      console.log("PDF PREVIEW VERIFICATION SUCCESS!");
    } else {
      console.log("FAIL: Status or content-type mismatch!");
    }
  } catch (err) {
    console.error("FAIL requesting preview:", err.response ? err.response.status : err.message);
  }
}

runTest().catch(console.error);
