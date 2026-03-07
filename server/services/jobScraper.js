/**
 * Job data pipeline: Kaggle dataset import only.
 * Reads server/datasets/linkedin_jobs.csv and upserts into MongoDB.
 * For direct import use: npm run dataset:import
 */
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const dotenv = require("dotenv");
const connectDB = require("../config/db");
const Job = require("../models/Job");
const { extractSkillsFromText } = require("../utils/skills");

dotenv.config();

const CSV_PATH = path.join(__dirname, "..", "datasets", "jobs.csv");
const VALID_CATEGORIES = [
  "Software", "Data", "Marketing", "Support", "Technology", "Finance",
  "Healthcare", "Sales", "Customer Support", "HR", "Manufacturing", "Education", "Other",
];

function readCsv() {
  function isIndianLocation(loc) {
    return /\bIndia\b/i.test(loc);
  }

  return new Promise((resolve, reject) => {
    const results = [];
    if (!fs.existsSync(CSV_PATH)) {
      return resolve([]);
    }
    fs.createReadStream(CSV_PATH)
      .pipe(csv())
      .on("data", (row) => {
        const jobTitle = (row.title || row.jobTitle || row.job_title || "Unknown Job").trim();
        const company = (row.company || row.company_name || row.employer || "Unknown Company").trim();
        const city = (row.location || row.city || row.job_location || "").trim();

        if (!isIndianLocation(city)) {
          return; // ignore non‑Indian rows
        }

        const description = (row.description || row.jobDescription || row.job_description || `${jobTitle} at ${company}.`).trim();
        const skills = extractSkillsFromText(`${jobTitle} ${description}`);
        results.push({
          jobTitle,
          company,
          city,
          jobCategory: "Other",
          skills,
          source: "Kaggle Dataset",
          experienceRequired: "Not specified",
          jobDescription: description,
          postedDate: new Date(),
        });
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}


async function scrapeJobs() {
  await connectDB();
  const results = await readCsv();
  let inserted = 0;
  for (const job of results) {
    try {
      const result = await Job.updateOne(
        { jobTitle: job.jobTitle, company: job.company },
        { $setOnInsert: job },
        { upsert: true }
      );
      if (result.upsertedCount) inserted += 1;
    } catch (_) {}
  }
  return { inserted, skipped: results.length - inserted };
}

module.exports = {
  scrapeJobs,
};
