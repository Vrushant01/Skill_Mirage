const Job = require("../models/Job");

const riskLevelFromScore = (score) => {
  if (score >= 75) return "High";
  if (score >= 50) return "Medium";
  if (score >= 25) return "Low";
  return "Very Low";
};

const riskScoreForRole = (jobTitleRaw) => {
  const title = (jobTitleRaw || "").toLowerCase();
  if (!title) return 50;

  // High-risk: repetitive/process-driven roles
  if (title.includes("data entry")) return 85;
  if (title.includes("customer support") || title.includes("support executive")) return 80;
  if (title.includes("bpo") || title.includes("call center") || title.includes("telecaller")) return 82;

  // Medium-risk: mixed creative + tool-driven roles
  if (title.includes("digital marketing")) return 55;
  if (title.includes("sales")) return 60;
  if (title.includes("accountant") || title.includes("accounting")) return 65;

  // Lower-risk: software roles with higher problem solving
  if (title.includes("ai engineer")) return 10;
  if (title.includes("machine learning") || title.includes("ml engineer")) return 15;
  if (title.includes("software engineer") || title.includes("developer") || title.includes("engineer")) return 25;
  if (title.includes("data analyst") || title.includes("business analyst")) return 35;

  // Default
  return 50;
};

// GET /api/analytics/top-skills
exports.getTopSkills = async (req, res) => {
  try {
    const results = await Job.aggregate([
      { $match: { skills: { $exists: true, $ne: [] } } },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" } } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);

    return res.json(
      results.map((r) => ({
        skill: r._id,
        count: r.count,
      }))
    );
  } catch (err) {
    console.error("Top skills analytics error:", err);
    return res.status(500).json({ message: "Failed to fetch top skills" });
  }
};

// GET /api/analytics/jobs-by-city
exports.getJobsByCity = async (req, res) => {
  try {
    const results = await Job.aggregate([
      { $match: { city: { $exists: true, $type: "string", $ne: "" } } },
      { $group: { _id: "$city", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return res.json(
      results.map((r) => ({
        city: r._id,
        count: r.count,
      }))
    );
  } catch (err) {
    console.error("Jobs by city analytics error:", err);
    return res.status(500).json({ message: "Failed to fetch jobs by city" });
  }
};

// GET /api/analytics/jobs-by-category
exports.getJobsByCategory = async (req, res) => {
  try {
    const results = await Job.aggregate([
      { $match: { jobCategory: { $exists: true, $type: "string", $ne: "" } } },
      { $group: { _id: "$jobCategory", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return res.json(
      results.map((r) => ({
        jobCategory: r._id,
        count: r.count,
      }))
    );
  } catch (err) {
    console.error("Jobs by category analytics error:", err);
    return res.status(500).json({ message: "Failed to fetch jobs by category" });
  }
};

// GET /api/analytics/automation-risk
exports.getAutomationRisk = async (req, res) => {
  try {
    // Get most common job roles; attach rule-based risk score
    const roles = await Job.aggregate([
      { $match: { jobTitle: { $exists: true, $type: "string", $ne: "" } } },
      { $group: { _id: "$jobTitle", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 },
    ]);

    const results = roles.map((r) => {
      const riskScore = riskScoreForRole(r._id);
      return {
        jobTitle: r._id,
        count: r.count,
        riskScore,
        riskLevel: riskLevelFromScore(riskScore),
      };
    });

    return res.json(results);
  } catch (err) {
    console.error("Automation risk analytics error:", err);
    return res.status(500).json({ message: "Failed to fetch automation risk" });
  }
};

// GET /api/analytics/platform-stats
exports.getPlatformStats = async (req, res) => {
  try {
    const [totalJobs, jobsWithSkills, distinctSkills] = await Promise.all([
      Job.countDocuments({}),
      Job.countDocuments({ skills: { $exists: true, $type: "array", $ne: [] } }),
      Job.distinct("skills", { skills: { $exists: true, $type: "array", $ne: [] } }),
    ]);

    const skillsTracked = distinctSkills
      .filter((s) => typeof s === "string" && s.trim().length > 0).length;

    const accuracy =
      totalJobs > 0 ? Math.round((jobsWithSkills / totalJobs) * 100) : 0;

    return res.json({
      totalJobs,
      skillsTracked,
      accuracy,
    });
  } catch (err) {
    console.error("Platform stats analytics error:", err);
    return res.status(500).json({ message: "Failed to fetch platform stats" });
  }
};


