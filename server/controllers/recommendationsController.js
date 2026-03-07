const Job = require("../models/Job");
const { normalizeJobTitle, buildTitleRegex } = require("../utils/normalizeJobTitle");

const escapeRegex = (str) => String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const inferJobType = (titleRaw, descRaw) => {
  const t = `${titleRaw || ""} ${descRaw || ""}`.toLowerCase();
  const has = (re) => re.test(t);

  if (has(/\bintern(ship)?\b/)) return "Internship";
  if (has(/\bpart[-\s]?time\b/)) return "Part Time";
  if (has(/\bcontract\b|\bfreelance\b|\bconsultant\b|\bconsulting\b/)) return "Contract";
  if (has(/\bremote\b|\bwork from home\b|\bwfh\b|\bhybrid\b/)) return "Remote";
  if (has(/\bfull[-\s]?time\b/)) return "Full Time";

  // Default most jobs are full-time if unspecified
  return "Full Time";
};

// GET /api/recommendations/job-titles?q=
exports.getJobTitleSuggestions = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    const regex = q ? new RegExp(escapeRegex(q), "i") : null;

    const agg = await Job.aggregate([
      { $match: regex ? { jobTitle: { $regex: regex } } : { jobTitle: { $exists: true, $type: "string", $ne: "" } } },
      { $group: { _id: "$jobTitle", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 250 },
    ]);

    const out = [];
    const seen = new Set();
    for (const r of agg) {
      const normalized = normalizeJobTitle(r?._id);
      if (!normalized) continue;
      const key = normalized.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(normalized);
      if (out.length >= 10) break;
    }

    return res.json(out);
  } catch (err) {
    console.error("Job title recommendations error:", err);
    return res.status(500).json({ message: "Failed to fetch job title suggestions" });
  }
};

// GET /api/recommendations/cities?q=
exports.getCitySuggestions = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    const regex = q ? new RegExp(escapeRegex(q), "i") : null;

    const agg = await Job.aggregate([
      { $match: { city: { $exists: true, $type: "string", $ne: "" }, ...(regex ? { city: { $regex: regex } } : {}) } },
      { $group: { _id: "$city", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);

    const out = [];
    const seen = new Set();
    for (const r of agg) {
      const city = String(r?._id || "").trim();
      if (!city) continue;
      const key = city.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(city);
      if (out.length >= 10) break;
    }

    return res.json(out);
  } catch (err) {
    console.error("City recommendations error:", err);
    return res.status(500).json({ message: "Failed to fetch city suggestions" });
  }
};

// GET /api/recommendations/skills?q=
exports.getSkillSuggestions = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    const regex = q ? new RegExp(escapeRegex(q), "i") : null;

    const agg = await Job.aggregate([
      { $match: { skills: { $exists: true, $ne: [] } } },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" }, ...(regex ? { skills: { $regex: regex } } : {}) } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return res.json(agg.map((r) => String(r._id)));
  } catch (err) {
    console.error("Skills recommendations error:", err);
    return res.status(500).json({ message: "Failed to fetch skills suggestions" });
  }
};

// GET /api/recommendations/job-types?jobTitle=
exports.getJobTypeSuggestions = async (req, res) => {
  try {
    const jobTitle = String(req.query.jobTitle || "").trim();
    if (!jobTitle) return res.json([]);

    const normalized = normalizeJobTitle(jobTitle);
    const titleRegex = buildTitleRegex(normalized);

    const sample = await Job.find(
      { jobTitle: { $regex: titleRegex } },
      { jobTitle: 1, jobDescription: 1 }
    )
      .limit(500)
      .lean();

    const counts = new Map();
    for (const j of sample) {
      const type = inferJobType(j?.jobTitle, j?.jobDescription);
      counts.set(type, (counts.get(type) || 0) + 1);
    }

    const out = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([type]) => type)
      .slice(0, 5);

    return res.json(out);
  } catch (err) {
    console.error("Job type recommendations error:", err);
    return res.status(500).json({ message: "Failed to fetch job type suggestions" });
  }
};

// GET /api/recommendations/insights?jobTitle=&city=
exports.getAnalyzeInsights = async (req, res) => {
  try {
    const jobTitle = String(req.query.jobTitle || "").trim();
    const city = String(req.query.city || "").trim();
    if (!jobTitle || !city) {
      return res.status(400).json({ message: "jobTitle and city are required" });
    }

    const normalized = normalizeJobTitle(jobTitle);
    const titleRegex = buildTitleRegex(normalized);
    const cityRegex = new RegExp(`^${escapeRegex(city)}$`, "i");

    const now = new Date();
    const last30Start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const prev30Start = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [jobDemand, topSkillsAgg, recentCount, prevCount, categoryAgg] = await Promise.all([
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex } }),
      Job.aggregate([
        { $match: { jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex } } },
        { $limit: 800 },
        { $unwind: "$skills" },
        { $match: { skills: { $type: "string", $ne: "" } } },
        { $group: { _id: "$skills", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex }, postedDate: { $gte: last30Start } }),
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex }, postedDate: { $gte: prev30Start, $lt: last30Start } }),
      Job.aggregate([
        { $match: { jobTitle: { $regex: titleRegex } } },
        { $group: { _id: "$jobCategory", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
    ]);

    let jobGrowth = 0;
    if (prevCount > 0) jobGrowth = Math.round(((recentCount - prevCount) / prevCount) * 100);
    else if (recentCount > 0) jobGrowth = 10;

    const topSkills = topSkillsAgg.map((s) => String(s._id));
    const jobCategory = categoryAgg[0]?._id || "Other";

    // Similar roles: same category, grouped by normalized title, most frequent
    const sample = await Job.find({ jobCategory }, { jobTitle: 1 }).limit(4000).lean();
    const counts = new Map();
    for (const j of sample) {
      const t = normalizeJobTitle(j?.jobTitle);
      if (!t) continue;
      const key = t.toLowerCase();
      if (key === normalized.toLowerCase()) continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    const similarRoles = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);

    return res.json({ jobDemand, topSkills, similarRoles, jobGrowth });
  } catch (err) {
    console.error("Analyze insights error:", err);
    return res.status(500).json({ message: "Failed to fetch insights" });
  }
};

