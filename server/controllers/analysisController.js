const CareerReport = require("../models/CareerReport");
const JobSearchHistory = require("../models/JobSearchHistory");

// Simple heuristic risk analysis – placeholder for AI model
const computeRiskAndPath = ({ jobTitle, experience, skills = [], description = "" }) => {
  const expYearsMatch = (experience || "").match(/(\d+)-?(\d+)?/);
  let baseRisk = 60;
  if (expYearsMatch) {
    const years = parseInt(expYearsMatch[1], 10);
    if (years <= 1) baseRisk = 75;
    else if (years <= 3) baseRisk = 65;
    else if (years <= 5) baseRisk = 55;
    else baseRisk = 45;
  }

  const skillBonus = Math.min(skills.length * 2, 20);
  let riskScore = Math.max(10, Math.min(90, baseRisk - skillBonus));

  const saferCareerOptions = [
    `AI-augmented ${jobTitle}`,
    "Data & insights specialist",
    "Product & strategy roles",
  ];

  const reskillingPath = [
    "Strengthen data literacy and basic statistics",
    "Learn one mainstream programming language used in your domain",
    "Adopt AI tools for daily workflows and automation",
    "Build a portfolio of projects that combine your domain with AI",
  ];

  if ((description || "").toLowerCase().includes("repetitive")) {
    riskScore = Math.min(95, riskScore + 10);
  }

  const suggestedCareer = saferCareerOptions[0];

  return { riskScore, saferCareerOptions, reskillingPath, suggestedCareer };
};

// POST /api/analyze
exports.analyzeJob = async (req, res) => {
  try {
    const userId = req.userId;
    const { jobTitle, city, experience, skills, description } = req.body;

    if (!jobTitle || !city || !experience) {
      return res.status(400).json({ message: "jobTitle, city and experience are required" });
    }

    const { riskScore, saferCareerOptions, reskillingPath, suggestedCareer } = computeRiskAndPath({
      jobTitle,
      experience,
      skills,
      description,
    });

    const report = await CareerReport.create({
      userId,
      jobTitle,
      city,
      riskScore,
      suggestedCareer,
      reskillingPath,
    });

    return res.status(201).json({
      reportId: report._id,
      jobTitle,
      city,
      riskScore,
      saferCareerOptions,
      reskillingPath,
      suggestedCareer,
      createdAt: report.createdAt,
    });
  } catch (err) {
    console.error("Analyze job error:", err);
    return res.status(500).json({ message: "Failed to analyze job" });
  }
};

// GET /api/reports
exports.getReports = async (req, res) => {
  try {
    const userId = req.userId;
    const reports = await CareerReport.find({ userId }).sort({ createdAt: -1 });
    return res.json(reports);
  } catch (err) {
    console.error("Get reports error:", err);
    return res.status(500).json({ message: "Failed to fetch reports" });
  }
};

// POST /api/search
exports.saveSearch = async (req, res) => {
  try {
    const userId = req.userId;
    const { jobTitle, city } = req.body;

    if (!jobTitle || !city) {
      return res.status(400).json({ message: "jobTitle and city are required" });
    }

    const history = await JobSearchHistory.create({
      userId,
      jobTitle,
      city,
    });

    return res.status(201).json(history);
  } catch (err) {
    console.error("Save search error:", err);
    return res.status(500).json({ message: "Failed to save search history" });
  }
};

// GET /api/search
exports.getSearchHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const history = await JobSearchHistory.find({ userId }).sort({ searchedAt: -1 });
    return res.json(history);
  } catch (err) {
    console.error("Get search history error:", err);
    return res.status(500).json({ message: "Failed to fetch search history" });
  }
};

