require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { User, Job, ScraperRun, ScraperConfig } = require("../models");
const { runScraper } = require("../scrapers/runner");

async function main() {
  console.log("--------------------------------------------------");
  console.log("STARTING GOVERNMENT JOBS PLATFORM INTEGRATION TESTS");
  console.log("--------------------------------------------------");

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("FAIL: MONGODB_URI is not set in .env file.");
    process.exit(1);
  }

  try {
    console.log(`Connecting to MongoDB at: ${mongoUri.split("@").pop()} ...`);
    await mongoose.connect(mongoUri);
    console.log("SUCCESS: Connected to MongoDB successfully!");
  } catch (err) {
    console.error("FAIL: Connection to MongoDB failed.", err);
    process.exit(1);
  }

  try {
    // 1. Verify schema registration and document counts
    console.log("\n1. Verifying Mongoose Schemas & Database Collections...");
    
    const userCount = await User.countDocuments();
    const jobCount = await Job.countDocuments();
    const runCount = await ScraperRun.countDocuments();
    const configCount = await ScraperConfig.countDocuments();

    console.log(`  - Users registered: ${userCount}`);
    console.log(`  - Jobs stored: ${jobCount}`);
    console.log(`  - Scraper Runs logged: ${runCount}`);
    console.log(`  - Scraper Configurations: ${configCount}`);
    
    console.log("SUCCESS: Schemas loaded and database collections are queryable.");

    // 2. Perform CRUD check on a temporary test job
    console.log("\n2. Verifying database CRUD operations...");
    const testGuid = "test_guid_123456789";
    
    // Clean up if it exists
    await Job.deleteOne({ guid: testGuid });

    const testJob = new Job({
      title: "Test Job Notification",
      organization: "TEST_ORG",
      notification_date: "2026-06-13",
      application_start_date: "2026-06-13",
      application_last_date: "2026-07-13",
      vacancies: 10,
      official_notification_url: "https://example.com/notif",
      official_apply_url: "https://example.com/apply",
      category: "Test Category",
      state: "Central",
      qualification: "Graduate",
      guid: testGuid
    });

    await testJob.save();
    console.log("  - Successfully created/inserted test job.");

    const retrievedJob = await Job.findOne({ guid: testGuid });
    if (!retrievedJob || retrievedJob.organization !== "TEST_ORG") {
      throw new Error("Could not retrieve inserted job correctly.");
    }
    console.log("  - Successfully retrieved test job from DB.");

    await Job.deleteOne({ guid: testGuid });
    console.log("  - Successfully deleted test job.");
    console.log("SUCCESS: DB CRUD operations verified.");

    // 3. Test Scraper Execution Runner (specifically SSCScraper in force mode)
    console.log("\n3. Testing Scraper Runner (SSCScraper)...");
    const testScraperName = "SSCScraper";
    
    // Force run to ignore schedule intervals
    const result = await runScraper(testScraperName, true);
    
    console.log("  - Execution Result Status:", result.status);
    console.log("  - Jobs Found:", result.jobs_found);
    console.log("  - Jobs Added:", result.jobs_added);

    if (result.status !== "SUCCESS" && result.status !== "SKIPPED") {
      throw new Error(`Scraper execution returned status: ${result.status}. Error: ${result.error}`);
    }

    console.log("SUCCESS: Scraper Runner tested successfully!");

    // 4. Verify config generation
    const scraperConfig = await ScraperConfig.findOne({ scraper_name: testScraperName });
    if (!scraperConfig) {
      throw new Error("Scraper config was not automatically initialized during execution.");
    }
    console.log(`SUCCESS: ScraperConfig initialized for ${testScraperName}.`);

    console.log("\n--------------------------------------------------");
    console.log("ALL TESTS COMPLETED SUCCESSFULLY!");
    console.log("--------------------------------------------------");
    process.exit(0);

  } catch (err) {
    console.error("\nFAIL: Test run failed with error:", err.message);
    console.error(err);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

main();
