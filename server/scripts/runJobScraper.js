require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const { scrapeJobs } = require("../services/jobScraper");

const run = async () => {
  try {
    console.log("[SCRAPER] Starting job scraping...");
    const { inserted } = await scrapeJobs();
    console.log(`[SCRAPER] Jobs inserted: ${inserted}`);
    console.log("[SCRAPER] Finished successfully.");
  } catch (err) {
    console.error("[SCRAPER] Error:", err?.message || err);
    process.exit(1);
  } finally {
    try {
      await mongoose.connection.close();
    } catch {
      // ignore
    }
    process.exit(0);
  }
};

run();

