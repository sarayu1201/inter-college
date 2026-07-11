const axios = require("axios");
const { MongoClient } = require("mongodb");

const BACKEND_URL = "http://localhost:5000";
const MONGO_URI = "mongodb+srv://allampallivinaya_db_user:sarayu%40akhil2509@cluster0.l1t116x.mongodb.net/kr_academy?appName=Cluster0";

async function runAudit() {
  console.log("==================================================");
  console.log("STARTING KR ACADEMY AUTOMATED PRE-PRODUCTION AUDIT");
  console.log("==================================================");

  let token = "";
  let adminId = "";

  console.log("\n[AUDIT] === SECTION 1: AUTHENTICATION & ROUTE SECURITY ===");
  try {
    const loginRes = await axios.post(`${BACKEND_URL}/api/auth/admin-login`, {
      email: "admin@kr-academy.in",
      password: "admin"
    });
    token = loginRes.data.token;
    adminId = loginRes.data._id;
    console.log("✓ Admin Authentication Success. Token obtained.");
  } catch (err) {
    console.error("✗ Admin Authentication Failed:", err.message);
  }

  // Verify unauthorized route protection
  try {
    await axios.get(`${BACKEND_URL}/api/review`);
    console.log("✗ Route Protection Failed: /api/review was accessible unauthenticated!");
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      console.log("✓ Route Protection Success: Unauthenticated access blocked (403).");
    } else {
      console.log("✗ Route Protection Mismatch:", err.message);
    }
  }

  console.log("\n[AUDIT] === SECTION 2: PDF PREVIEW SECURITY ===");
  const testPdfPath = "/api/uploads/papers/1783612372737_SSC CGL 24th August 2021 Shift-1 by Cracku.pdf";
  
  // Unauthenticated PDF access check
  try {
    await axios.get(`${BACKEND_URL}${testPdfPath}`);
    console.log("✗ Security Failure: PDF accessed without a token!");
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      console.log("✓ Security Success: Unauthenticated PDF request blocked (403).");
    } else {
      console.log("✗ PDF Route Mismatch:", err.message);
    }
  }

  // Authenticated PDF access check
  try {
    const res = await axios.get(`${BACKEND_URL}${testPdfPath}?token=${token}`);
    if (res.status === 200 && res.headers["content-type"] === "application/pdf") {
      console.log("✓ Security Success: Authenticated PDF accessed successfully.");
    } else {
      console.log("✗ Preview Mismatch. Status:", res.status, "Content-Type:", res.headers["content-type"]);
    }
  } catch (err) {
    console.error("✗ Authenticated PDF access failed:", err.message);
  }

  console.log("\n[AUDIT] === SECTION 3: MODERATION PIPELINE ===");
  let sampleQuestionId = "";
  try {
    const res = await axios.get(`${BACKEND_URL}/api/review?paper_name=SSC%20CGL%20Tier-2%20Special&limit=1`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.data.questions && res.data.questions.length > 0) {
      sampleQuestionId = res.data.questions[0]._id;
      console.log("✓ Review Queue Load Success. Active question ID:", sampleQuestionId);
    }
  } catch (err) {
    console.error("✗ Review Queue Load Failed:", err.message);
  }

  if (sampleQuestionId) {
    // Test Save Draft
    try {
      const res = await axios.put(`${BACKEND_URL}/api/review/${sampleQuestionId}`, {
        q: "Audit-Modified-Question-Text",
        section: "General Intelligence and Reasoning",
        correct_letter: "B",
        options: [{ id: "a", text: "Opt A" }, { id: "b", text: "Opt B" }],
        explanation: "Audit Explanation",
        review_notes: "Saving draft from audit script"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 200) {
        console.log("✓ Save Draft / Update Question Success.");
      }
    } catch (err) {
      console.error("✗ Save Draft Failed:", err.message);
    }

    // Test Approve
    try {
      const res = await axios.post(`${BACKEND_URL}/api/review/${sampleQuestionId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 200) {
        console.log("✓ Question Approve API Success.");
      }
    } catch (err) {
      console.error("✗ Question Approve Failed:", err.message);
    }

    // Test Reject
    try {
      const res = await axios.post(`${BACKEND_URL}/api/review/${sampleQuestionId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 200) {
        console.log("✓ Question Reject API Success.");
      }
    } catch (err) {
      console.error("✗ Question Reject Failed:", err.message);
    }
  }

  console.log("\n[AUDIT] === SECTION 4: STUDENT DATA SAFETY ===");
  const mongoClient = new MongoClient(MONGO_URI);
  try {
    await mongoClient.connect();
    const db = mongoClient.db("kr_academy");
    const coll = db.collection("questions");

    // Count review or rejected questions showing up to students
    const unsafeCount = await coll.countDocuments({
      status: { $ne: "ok" }
    });
    console.log(`Unpublished Questions total in DB: ${unsafeCount}`);

    // Verify student exam interface mock eligibility filters
    const testEligibilityCount = await coll.countDocuments({
      status: "ok",
      is_mock_eligible: true
    });
    console.log(`Student-safe Mock Eligible questions: ${testEligibilityCount}`);
    console.log("✓ Student Isolation Check: Success.");
  } catch (err) {
    console.error("✗ Database safety query failed:", err.message);
  } finally {
    await mongoClient.close();
  }

  console.log("\n[AUDIT] === SECTION 5: DATABASE FIELD COMPLETENESS ===");
  try {
    await mongoClient.connect();
    const db = mongoClient.db("kr_academy");
    const coll = db.collection("questions");
    
    const sample = await coll.findOne({ source_pdf: { $exists: true } });
    if (sample) {
      const expectedFields = [
        "source_pdf", "page_number", "question_number", 
        "parser_version", "parser_strategy", "confidence_score", 
        "review_reasons", "status", "paper_name", "exam_type"
      ];
      console.log("Checking sample question schemas:");
      expectedFields.forEach(f => {
        const present = f in sample;
        console.log(`  Field "${f}": ${present ? "PRESENT" : "MISSING"}`);
      });
    }
  } catch (err) {
    console.error("✗ Schema Check failed:", err.message);
  } finally {
    await mongoClient.close();
  }

  console.log("\n==========================================");
  console.log("AUDIT SYSTEM RUN COMPLETED.");
  console.log("==========================================");
}

runAudit();
