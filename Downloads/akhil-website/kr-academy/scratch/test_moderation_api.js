const axios = require("axios");

async function testApi() {
  const BACKEND_URL = "http://localhost:5000";
  const headers = {
    headers: {
      Authorization: "Bearer TEST_ADMIN_TOKEN"
    }
  };

  console.log("=== STARTING INTEGRATION TESTS FOR MODERATION SYSTEM API ===");

  // 1. GET /api/review
  console.log("\n1. Testing GET /api/review...");
  const listRes = await axios.get(`${BACKEND_URL}/api/review?status=needs_review`, headers);
  if (!listRes.data.success || !Array.isArray(listRes.data.questions)) {
    throw new Error("GET /api/review failed!");
  }
  console.log(`Success! Found ${listRes.data.questions.length} flagged questions.`);

  const targetQ = listRes.data.questions.find(q => q.source_pdf === "mock_test_temp.pdf");
  if (!targetQ) {
    throw new Error("Target mock question not found in review queue!");
  }
  const qId = targetQ._id;
  console.log(`Target Mock Question ID: ${qId}`);

  // 2. GET /api/review/:id
  console.log(`\n2. Testing GET /api/review/${qId}...`);
  const getRes = await axios.get(`${BACKEND_URL}/api/review/${qId}`, headers);
  if (!getRes.data.success || getRes.data.question._id !== qId) {
    throw new Error("GET /api/review/:id failed!");
  }
  console.log("Success! Retrieved correct question details.");

  // 3. PUT /api/review/:id (Save Draft)
  console.log(`\n3. Testing PUT /api/review/${qId} (Save Draft)...`);
  const updatePayload = {
    q: "What is the value of 5 + 5? (Updated Statement)",
    options: [
      { id: "a", text: "8" },
      { id: "b", text: "10 (Correct)" },
      { id: "c", text: "12" },
      { id: "d", text: "15" }
    ],
    correct_letter: "B",
    section: "Quantitative Aptitude",
    explanation: "5 + 5 equals 10. Simple addition.",
    difficulty: "Easy",
    topic: "Addition",
    tags: "basic, math, addition",
    review_notes: "Checked statement layout.",
    edit_reason: "Refining text layout"
  };

  const putRes = await axios.put(`${BACKEND_URL}/api/review/${qId}`, updatePayload, headers);
  if (!putRes.data.success || putRes.data.question.q !== updatePayload.q) {
    throw new Error("PUT /api/review/:id failed to update question!");
  }
  console.log("Success! Draft saved.");
  console.log("Audit log entry count:", putRes.data.question.audit_history.length);
  if (putRes.data.question.audit_history.length === 0) {
    throw new Error("Audit log was not created!");
  }

  // 4. POST /api/review/:id/approve (Approve & Publish)
  console.log(`\n4. Testing POST /api/review/${qId}/approve (Approve & Publish)...`);
  const approveRes = await axios.post(`${BACKEND_URL}/api/review/${qId}/approve`, {}, headers);
  if (!approveRes.data.success) {
    throw new Error("POST /api/review/:id/approve failed!");
  }
  console.log("Success! Question approved and published.");

  // 5. Query published question
  console.log("\n5. Verifying approved question is in published queue...");
  const pubListRes = await axios.get(`${BACKEND_URL}/api/review?status=ok`, headers);
  const approvedQ = pubListRes.data.questions.find(q => q._id === qId);
  if (!approvedQ) {
    throw new Error("Approved question was not found in the published ('ok') list!");
  }
  console.log(`Success! Approved question status = '${approvedQ.status}', is_mock_eligible = ${approvedQ.is_mock_eligible}`);
  console.log("Final Audit History Length:", approvedQ.audit_history.length);
  
  console.log("\n=== ALL MODERATION API TESTS PASSED SUCCESSFULLY! ===");
}

testApi().catch(err => {
  console.error("Test failure:", err.message);
  if (err.response) {
    console.error("Response error details:", err.response.data);
  }
  process.exit(1);
});
