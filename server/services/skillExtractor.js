const dotenv = require("dotenv");
const connectDB = require("../config/db");
const Job = require("../models/Job");
const { extractSkillsFromText } = require("../utils/skills");

dotenv.config();

const BATCH_SIZE = 500;

const extractSkillsForJobs = async () => {
  await connectDB();

  let processed = 0;
  let updated = 0;
  let skipped = 0;
  let errors = 0;

  // Only jobs where skills are missing or empty
  const baseQuery = {
    $or: [{ skills: { $exists: false } }, { skills: { $size: 0 } }],
  };

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const jobs = await Job.find(baseQuery)
      .select({ jobTitle: 1, jobDescription: 1, skills: 1 })
      .limit(BATCH_SIZE)
      .lean()
      .exec();

    if (!jobs.length) break;

    const operations = [];

    for (const job of jobs) {
      processed += 1;

      const text = `${job.jobTitle || ""} ${job.jobDescription || ""}`;
      const skills = extractSkillsFromText(text);

      if (!skills.length) {
        skipped += 1;
        continue;
      }

      operations.push({
        updateOne: {
          filter: { _id: job._id },
          update: { $set: { skills } },
        },
      });
    }

    if (!operations.length) {
      continue;
    }

    try {
      const result = await Job.bulkWrite(operations, { ordered: false });
      updated += result.modifiedCount || 0;
    } catch (err) {
      errors += 1;
      // Log once per batch to avoid noisy output
      // eslint-disable-next-line no-console
      console.error("[skills] Bulk update error:", err?.message || err);
    }
  }

  // eslint-disable-next-line no-console
  console.log(
    `[skills] Extraction completed. processed=${processed}, updated=${updated}, skipped=${skipped}, errors=${errors}`
  );

  return { processed, updated, skipped, errors };
};

module.exports = {
  extractSkillsForJobs,
};

