const mongoose = require("mongoose");
const { extractSkillsForJobs } = require("../services/skillExtractor");

const run = async () => {
  try {
    console.log("[SKILLS] Starting skill extraction...");
    const { updated } = await extractSkillsForJobs();
    console.log(`[SKILLS] Updated jobs: ${updated}`);
    console.log("[SKILLS] Completed.");
  } catch (err) {
    console.error("[SKILLS] Error:", err?.message || err);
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

