const CareerReport = require("../models/CareerReport");
const JobSearchHistory = require("../models/JobSearchHistory");
const Job = require("../models/Job");
const { normalizeJobTitle, buildTitleRegex } = require("../utils/normalizeJobTitle");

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

const automationRiskScore = (jobTitleRaw) => {
  const title = (jobTitleRaw || "").toLowerCase();
  if (!title) return 50;

  if (title.includes("data entry")) return 85;
  if (title.includes("customer support") || title.includes("support executive")) return 80;
  if (title.includes("bpo") || title.includes("call center") || title.includes("telecaller")) return 82;
  if (title.includes("ai engineer")) return 10;
  if (title.includes("machine learning") || title.includes("ml engineer")) return 15;
  if (title.includes("software engineer") || title.includes("developer")) return 30;
  if (title.includes("digital marketing")) return 55;

  return 50;
};

const automationRiskLevel = (score) => {
  if (score <= 20) return "Very Low";
  if (score <= 40) return "Low";
  if (score <= 60) return "Medium";
  if (score <= 80) return "High";
  return "Very High";
};

const escapeRegex = (str) =>
  String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeSkill = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+.#-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const freeCodeCampCurriculumLinkForSkill = (skillNorm) => {
  if (skillNorm.includes("react") || skillNorm.includes("redux") || skillNorm.includes("sass") || skillNorm.includes("bootstrap")) {
    return {
      title: "Front End Development Libraries",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/front-end-development-libraries/",
    };
  }
  if (skillNorm.includes("node") || skillNorm.includes("express") || skillNorm.includes("rest") || skillNorm.includes("api") || skillNorm.includes("mongodb") || skillNorm.includes("mongoose")) {
    return {
      title: "Back End Development and APIs",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/back-end-development-and-apis/",
    };
  }
  if (skillNorm.includes("sql") || skillNorm.includes("postgres") || skillNorm.includes("postgresql") || skillNorm.includes("database") || skillNorm.includes("dbms") || skillNorm.includes("mysql")) {
    return {
      title: "Relational Database",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/relational-database/",
    };
  }
  if (skillNorm.includes("python")) {
    return {
      title: "Scientific Computing with Python",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/",
    };
  }
  if (skillNorm.includes("data analysis") || skillNorm.includes("pandas") || skillNorm.includes("numpy")) {
    return {
      title: "Data Analysis with Python",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/data-analysis-with-python/",
    };
  }
  if (skillNorm.includes("machine learning") || skillNorm.includes("ml")) {
    return {
      title: "Machine Learning with Python",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/machine-learning-with-python/",
    };
  }
  if (skillNorm.includes("javascript") || skillNorm === "js" || skillNorm.includes("typescript")) {
    return {
      title: "JavaScript Algorithms and Data Structures",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/",
    };
  }
  if (skillNorm.includes("html") || skillNorm.includes("css") || skillNorm.includes("responsive")) {
    return {
      title: "Responsive Web Design",
      provider: "freeCodeCamp",
      link: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    };
  }
  return null;
};

const getCourseCandidates = (skill) => {
  const skillNorm = normalizeSkill(skill);

  const candidates = [];

  // Cloud → Google Cloud Skills Boost
  if (
    skillNorm.includes("google cloud") ||
    skillNorm.includes("gcp") ||
    skillNorm.includes("bigquery") ||
    skillNorm.includes("vertex") ||
    (skillNorm.includes("cloud") && !skillNorm.includes("soundcloud")) ||
    skillNorm.includes("gke") ||
    skillNorm.includes("cloud run") ||
    skillNorm.includes("cloud functions")
  ) {
    candidates.push({
      title: `${skill} (Google Cloud Skills Boost catalog)`,
      provider: "Google Cloud Skills Boost",
      link: `https://www.cloudskillsboost.google/catalog?format%5B%5D=courses&keywords=${encodeURIComponent(skill)}&locale=en`,
    });
  }

  // Statistics / math fundamentals → Khan Academy
  if (
    skillNorm.includes("statistics") ||
    skillNorm.includes("probability") ||
    skillNorm.includes("linear algebra") ||
    skillNorm.includes("calculus") ||
    (skillNorm === "math") ||
    skillNorm.includes("algebra")
  ) {
    candidates.push({
      title: `${skill} (Khan Academy)`,
      provider: "Khan Academy",
      link: `https://www.khanacademy.org/search?page_search_query=${encodeURIComponent(skill)}`,
    });
  }

  // Developer skills → freeCodeCamp curriculum (best-effort direct links)
  const fcc = freeCodeCampCurriculumLinkForSkill(skillNorm);
  if (fcc) candidates.push(fcc);

  // Academic/CS topics → NPTEL search (via site query)
  if (
    skillNorm.includes("dbms") ||
    skillNorm.includes("operating system") ||
    skillNorm === "os" ||
    skillNorm.includes("computer networks") ||
    skillNorm.includes("data structures") ||
    skillNorm.includes("algorithms") ||
    skillNorm.includes("compiler") ||
    skillNorm.includes("distributed") ||
    skillNorm.includes("ai") ||
    skillNorm.includes("machine learning")
  ) {
    candidates.push({
      title: `${skill} (NPTEL free courses)`,
      provider: "NPTEL",
      link: `https://www.google.com/search?q=${encodeURIComponent(`site:onlinecourses.nptel.ac.in ${skill} course`)}`,
    });
  }

  // Default: SWAYAM explorer search
  candidates.push({
    title: `${skill} (SWAYAM search)`,
    provider: "SWAYAM",
    link: `https://swayam.gov.in/explorer?searchText=${encodeURIComponent(skill)}`,
  });

  // Ensure provider is one of supported platforms
  const supported = new Set(["NPTEL", "SWAYAM", "freeCodeCamp", "Khan Academy", "Google Cloud Skills Boost"]);
  return candidates.filter((c) => supported.has(c.provider));
};

const pickFreeCourseForSkill = async (skill) => {
  // No external API calls to avoid brittle scraping/403s.
  // We return stable provider links or provider-specific search pages.
  const candidates = getCourseCandidates(skill);
  return candidates[0];
};

const getRequiredSkillsForCareer = async ({ targetCareer, city }) => {
  const normalizedCareer = normalizeJobTitle(targetCareer);
  const titleRegex = buildTitleRegex(normalizedCareer);
  const cityRegex = city ? new RegExp(escapeRegex(city), "i") : null;

  const aggFor = async (withCity) =>
    Job.aggregate([
      {
        $match: {
          jobTitle: { $regex: titleRegex },
          ...(withCity && cityRegex ? { city: { $regex: cityRegex } } : {}),
        },
      },
      { $limit: 1500 },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" } } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

  // Prefer city-specific demand; fallback to global for the career; final fallback: global top skills
  let skillsAgg = await aggFor(true);
  if (!skillsAgg || skillsAgg.length === 0) skillsAgg = await aggFor(false);
  if (!skillsAgg || skillsAgg.length === 0) {
    skillsAgg = await Job.aggregate([
      { $limit: 5000 },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" } } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);
  }

  return skillsAgg.map((s) => String(s._id)).filter(Boolean);
};

// POST /api/reskilling-roadmap
exports.getReskillingRoadmap = async (req, res) => {
  try {
    const { targetCareer, userSkills = [], city } = req.body || {};
    if (!targetCareer) {
      return res.status(400).json({ message: "targetCareer is required" });
    }

    const requiredSkills = await getRequiredSkillsForCareer({ targetCareer, city });

    const userSkillSet = new Set(
      (Array.isArray(userSkills) ? userSkills : [])
        .map(normalizeSkill)
        .filter(Boolean)
    );

    const roadmap = await Promise.all(
      requiredSkills.map(async (skill, idx) => {
        const completed = userSkillSet.has(normalizeSkill(skill));
        const course = await pickFreeCourseForSkill(skill);
        return {
          step: idx + 1,
          skill,
          completed,
          course,
        };
      })
    );

    return res.json({ roadmap });
  } catch (err) {
    console.error("Reskilling roadmap error:", err);
    return res.status(500).json({ message: "Failed to build reskilling roadmap" });
  }
};

// Fallback when no job market data – keyword-based suggestions
const suggestSaferCareersFallback = (jobTitleRaw) => {
  const title = (jobTitleRaw || "").toLowerCase();
  if (title.includes("customer support") || title.includes("bpo")) {
    return ["Customer Success Manager", "Digital Marketing Specialist", "Sales Operations Analyst"];
  }
  if (title.includes("data entry")) {
    return ["Data Analyst", "Back-office Operations Specialist", "Junior Business Analyst"];
  }
  if (title.includes("software engineer") || title.includes("developer")) {
    return ["AI-Augmented Software Engineer", "Data & Insights Specialist", "Product & Strategy Engineer"];
  }
  if (title.includes("ai engineer") || title.includes("machine learning")) {
    return ["AI Research Engineer", "Applied ML Engineer", "AI Product Lead"];
  }
  if (title.includes("digital marketing")) {
    return ["Growth Marketing Specialist", "Marketing Analytics Lead", "Product Marketing Manager"];
  }
  return [
    `AI-augmented ${jobTitleRaw || "version of your role"}`,
    "Data & insights specialist",
    "Product & strategy roles",
  ];
};

/**
 * STEP 2 — GROUP CAREERS
 * Group jobs by normalized career titles instead of raw job titles.
 */
const getTopCareersGrouped = async ({ jobCategory, city, scope, limit = 20 }) => {
  const match = {};
  if (scope === "category_city") {
    if (jobCategory) match.jobCategory = jobCategory;
    match.city = { $regex: new RegExp(escapeRegex(city), "i") };
  } else if (scope === "category_any") {
    if (jobCategory) match.jobCategory = jobCategory;
  } else if (scope === "global") {
    // Level 3: globally trending careers, grouped by normalized title
    const rawTop = await Job.aggregate([
      { $group: { _id: "$jobTitle", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 800 },
    ]);

    const counts = new Map();
    for (const r of rawTop) {
      const normalized = normalizeJobTitle(r?._id);
      if (!normalized || normalized.length < 3) continue;
      counts.set(normalized, (counts.get(normalized) || 0) + (r?.count || 0));
    }

    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([title]) => title);
  }

  const sample = await Job.aggregate([
    { $match: match },
    { $project: { jobTitle: 1 } },
    { $limit: 5000 },
  ]);

  const counts = new Map();
  for (const doc of sample) {
    const normalized = normalizeJobTitle(doc?.jobTitle);
    if (!normalized || normalized.length < 3) continue;
    counts.set(normalized, (counts.get(normalized) || 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([title]) => title);
};

const enrichCareerWithAnalytics = async (careerTitle, city) => {
  const regex = buildTitleRegex(careerTitle);
  const cityRegex = new RegExp(escapeRegex(city), "i");

  const now = new Date();
  const last30Start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const prev30Start = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const baseMatch = {
    jobTitle: { $regex: regex },
    city: { $regex: cityRegex },
  };

  const [jobDemand, topSkillsAgg, recentCount, previousCount] = await Promise.all([
    Job.countDocuments(baseMatch),
    Job.aggregate([
      { $match: { jobTitle: { $regex: regex }, city: { $regex: cityRegex } } },
      { $limit: 200 },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" } } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Job.countDocuments({
      ...baseMatch,
      postedDate: { $gte: last30Start },
    }),
    Job.countDocuments({
      ...baseMatch,
      postedDate: { $gte: prev30Start, $lt: last30Start },
    }),
  ]);

  const topSkills = topSkillsAgg.map((s) => String(s._id));

  let growth = 0;
  if (previousCount > 0) {
    growth = Math.round(((recentCount - previousCount) / previousCount) * 100);
  } else if (recentCount > 0) {
    // STEP 4 — Safe default when previous window is empty
    growth = 10;
  }

  return {
    title: careerTitle,
    growth,
    jobDemand,
    topSkills,
  };
};

/**
 * STEP 5 — RiskScore = 100 - (SkillScore + ExperienceScore + DemandScore)
 * SkillScore: how well user's skills match the market skills for that career (0–40)
 * ExperienceScore: from experience string (0–25)
 * DemandScore: from job demand in selected city (0–25)
 * DiversityScore: based on number of user skills (0–10)
 */
const computeCareerRiskFromMarket = async ({ careerTitle, city, experience, userSkills, jobType }) => {
  const titleRegex = buildTitleRegex(careerTitle);
  const cityRegex = new RegExp(`^${escapeRegex(city)}$`, "i");

  const [marketSkillsAgg, cityJobCount] = await Promise.all([
    Job.aggregate([
      { $match: { jobTitle: { $regex: titleRegex } } },
      { $limit: 400 },
      { $unwind: "$skills" },
      { $match: { skills: { $type: "string", $ne: "" } } },
      { $group: { _id: "$skills", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex } }),
  ]);

  const marketSkillNames = marketSkillsAgg.map((s) => String(s._id));

  const userSkillSet = new Set(
    (Array.isArray(userSkills) ? userSkills : [])
      .map((s) => (typeof s === "string" ? s.trim().toLowerCase() : ""))
      .filter(Boolean)
  );

  const matching = marketSkillNames.filter((skill) => userSkillSet.has(skill.toLowerCase()));
  const skillMatch = marketSkillNames.length > 0 ? matching.length / marketSkillNames.length : 0;
  const skillScore = Math.round(skillMatch * 40);

  const experienceScore = experienceScore25FromString(experience);
  const demandScore = demandScore25FromJobCount(cityJobCount);
  const diversityScore = diversityScore10FromSkills(userSkills);

  const totalScore = skillScore + experienceScore + demandScore + diversityScore;
  const jobTypeScore = jobTypeScoreFromJobType(jobType);
  const rawRisk = 100 - totalScore + jobTypeScore;
  const riskScore = Math.max(0, Math.min(100, rawRisk));
  const riskLevel = automationRiskLevel(riskScore);

  return { riskScore, riskLevel };
};

/**
 * STEP 7 — Fallback system (never return empty)
 * Level 1: same jobCategory AND same city
 * Level 2: same jobCategory ANY city
 * Level 3: globally trending careers (grouped by normalized title)
 */
const getSaferCareerOptions = async ({ jobTitle, city, jobCategory, experience, userSkills, jobType, currentRiskScore }) => {
  const currentNormalized = normalizeJobTitle(jobTitle);

  const level1 = await getTopCareersGrouped({ jobCategory, city, scope: "category_city", limit: 30 });
  const level2 = level1.length === 0
    ? await getTopCareersGrouped({ jobCategory, city, scope: "category_any", limit: 30 })
    : [];
  const level3 = level1.length === 0 && level2.length === 0
    ? await getTopCareersGrouped({ jobCategory: undefined, city, scope: "global", limit: 30 })
    : [];

  const candidatesRaw = (level1.length > 0 ? level1 : level2.length > 0 ? level2 : level3);
  const candidates = Array.from(new Set(candidatesRaw))
    .filter((t) => t && t.toLowerCase() !== (currentNormalized || "").toLowerCase())
    .slice(0, 12);

  if (candidates.length === 0) {
    // Last resort: heuristic fallback, normalized
    return suggestSaferCareersFallback(jobTitle).map((t) => normalizeJobTitle(t)).filter(Boolean);
  }

  const enriched = await Promise.all(
    candidates.map(async (t) => {
      const analytics = await enrichCareerWithAnalytics(t, city);
      const { riskScore, riskLevel } = await computeCareerRiskFromMarket({
        careerTitle: t,
        city,
        experience,
        userSkills,
        jobType,
      });
      return { ...analytics, riskScore, riskLevel };
    })
  );

  // Prefer careers that are actually "better" (lower risk than current job)
  const better = enriched.filter((c) => c.riskScore < currentRiskScore);
  const finalList = (better.length > 0 ? better : enriched)
    .sort((a, b) => (a.riskScore - b.riskScore) || (b.jobDemand - a.jobDemand))
    .slice(0, 5);

  return finalList;
};

const buildReskillingPath = (missingSkills = []) => {
  const coreSteps = [
    {
      step: 1,
      title: "Strengthen data literacy and statistics",
      description: "Build comfort with numbers, basic statistics, and interpreting charts used in your domain.",
    },
    {
      step: 2,
      title: "Learn a mainstream programming or automation language",
      description: "Pick one language (such as Python, SQL, or low-code tools) to automate repetitive tasks.",
    },
    {
      step: 3,
      title: "Adopt AI and analytics tools in daily workflows",
      description: "Integrate AI copilots, BI tools, or CRM/ATS analytics into your current work processes.",
    },
    {
      step: 4,
      title: "Build 2–3 portfolio projects in your domain",
      description: "Create real projects that combine your domain expertise with data, automation, or AI.",
    },
  ];

  if (!Array.isArray(missingSkills) || missingSkills.length === 0) {
    return coreSteps;
  }

  const uniqueMissing = Array.from(new Set(missingSkills));
  const primarySkill = uniqueMissing[0];
  const secondarySkill = uniqueMissing[1];

  const steps = [...coreSteps];

  steps[1] = {
    step: 2,
    title: `Learn ${primarySkill} from first principles`,
    description: `Complete a beginner-friendly course in ${primarySkill}, then apply it to at least one work-like project.`,
  };

  if (secondarySkill) {
    steps[2] = {
      step: 3,
      title: `Integrate ${secondarySkill} into your daily workflows`,
      description: `Use ${secondarySkill} on real tasks (reports, dashboards, campaigns, or automations) at least 2–3 times per week.`,
    };
  }

  return steps;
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

const experienceScoreFromString = (experienceRaw) => {
  const exp = (experienceRaw || "").toLowerCase();
  if (!exp) return 10;

  if (exp.includes("0-1") || exp.includes("0–1") || exp.includes("0 to 1")) return 5;
  if (exp.includes("1-3") || exp.includes("1–3") || exp.includes("1 to 3")) return 10;
  if (exp.includes("3-5") || exp.includes("3–5") || exp.includes("3 to 5")) return 18;
  if (exp.includes("5-10") || exp.includes("5–10") || exp.includes("5 to 10")) return 25;
  if (exp.includes("10+") || exp.includes("10+ years") || exp.includes("10+") || exp.includes("10 or more")) return 30;

  const match = exp.match(/(\d+)/);
  if (match) {
    const years = parseInt(match[1], 10);
    if (years <= 1) return 5;
    if (years <= 3) return 10;
    if (years <= 5) return 18;
    if (years <= 10) return 25;
    return 30;
  }
  return 10;
};

const experienceScore25FromString = (experienceRaw) => {
  const exp = (experienceRaw || "").toLowerCase();
  if (!exp) return 5;

  if (exp.includes("0-1") || exp.includes("0–1") || exp.includes("0 to 1")) return 5;
  if (exp.includes("1-3") || exp.includes("1–3") || exp.includes("1 to 3")) return 10;
  if (exp.includes("3-5") || exp.includes("3–5") || exp.includes("3 to 5")) return 18;
  if (exp.includes("5-10") || exp.includes("5–10") || exp.includes("5 to 10")) return 22;
  if (exp.includes("10+") || exp.includes("10+ years") || exp.includes("10 or more")) return 25;

  const match = exp.match(/(\d+)/);
  if (match) {
    const years = parseInt(match[1], 10);
    if (years <= 1) return 5;
    if (years <= 3) return 10;
    if (years <= 5) return 18;
    if (years <= 10) return 22;
    return 25;
  }

  return 5;
};

const demandScore25FromJobCount = (jobCount) => {
  const c = Number(jobCount || 0);
  if (c >= 200) return 25;
  if (c >= 100) return 20;
  if (c >= 50) return 15;
  if (c >= 10) return 10;
  return 5;
};

const diversityScore10FromSkills = (userSkills) => {
  const unique = new Set(
    (Array.isArray(userSkills) ? userSkills : [])
      .map(normalizeSkill)
      .filter(Boolean)
  );
  const n = unique.size;
  if (n <= 0) return 0;
  if (n === 1) return 2;
  if (n === 2) return 4;
  if (n === 3) return 6;
  if (n === 4) return 8;
  return 10;
};

const jobTypeScoreFromJobType = (jobTypeRaw) => {
  const t = String(jobTypeRaw || "").trim().toLowerCase();
  if (!t) return 0;
  if (t === "internship") return 2;
  if (t === "contract") return 4;
  if (t === "part time" || t === "part-time") return 5;
  if (t === "full time" || t === "full-time") return 0;
  if (t === "remote") return -2;
  return 0;
};

// POST /api/analyze-career
exports.analyzeCareer = async (req, res) => {
  try {
    const userId = req.userId;
    const { jobTitle, city, jobType, experience, skills = [], workDescription } = req.body || {};

    if (!jobTitle || !city || !experience) {
      return res.status(400).json({ message: "jobTitle, city and experience are required" });
    }

    const normalizedTitle = normalizeJobTitle(jobTitle);
    const titleRegex = buildTitleRegex(normalizedTitle);
    const cityRegex = new RegExp(`^${escapeRegex(city)}$`, "i");

    const [marketSkillsAgg, cityJobCount] = await Promise.all([
      Job.aggregate([
        { $match: { jobTitle: { $regex: titleRegex } } },
        { $limit: 200 },
        { $unwind: "$skills" },
        { $match: { skills: { $type: "string", $ne: "" } } },
        {
          $group: {
            _id: "$skills",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex } }),
    ]);

    const marketSkills = marketSkillsAgg.map((s) => ({
      skill: s._id,
      count: s.count,
    }));

    const userSkills = Array.isArray(skills)
      ? skills
          .map((s) => (typeof s === "string" ? s.trim() : ""))
          .filter(Boolean)
      : [];

    const userSkillSet = new Set(userSkills.map((s) => normalizeSkill(s)));

    const marketSkillNames = marketSkills.map((ms) => String(ms.skill));

    const matchingSkills = marketSkillNames.filter((skill) =>
      userSkillSet.has(normalizeSkill(skill))
    );

    const missingSkills = marketSkillNames.filter(
      (skill) => !userSkillSet.has(skill.toLowerCase())
    );

    // STEP 2 — Skill match score (0–40)
    const skillMatch = marketSkillNames.length > 0
      ? matchingSkills.length / marketSkillNames.length
      : 0;
    const skillScore = Math.round(skillMatch * 40);

    // STEP 3 — Experience score (0–25)
    const experienceScore = experienceScore25FromString(experience);

    // STEP 4 — Job demand score (0–25)
    const demandScore = demandScore25FromJobCount(cityJobCount);

    // STEP 5 — Skill diversity score (0–10)
    const diversityScore = diversityScore10FromSkills(userSkills);

    // STEP 6 — Final risk score
    const totalScore = skillScore + experienceScore + demandScore + diversityScore;
    const jobTypeScore = jobTypeScoreFromJobType(jobType);
    const rawRisk = 100 - totalScore + jobTypeScore;
    const riskScore = Math.max(0, Math.min(100, rawRisk));
    const riskLevel = automationRiskLevel(riskScore);

    const categoryAgg = await Job.aggregate([
      { $match: { jobTitle: { $regex: titleRegex } } },
      { $group: { _id: "$jobCategory", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]);
    const jobCategory = categoryAgg[0]?._id || "Other";

    // Extra analytics (Step 6)
    const now = new Date();
    const last30Start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const prev30Start = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const [recentCount, prevCount] = await Promise.all([
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex }, postedDate: { $gte: last30Start } }),
      Job.countDocuments({ jobTitle: { $regex: titleRegex }, city: { $regex: cityRegex }, postedDate: { $gte: prev30Start, $lt: last30Start } }),
    ]);
    let jobGrowth = 0;
    if (prevCount > 0) jobGrowth = Math.round(((recentCount - prevCount) / prevCount) * 100);
    else if (recentCount > 0) jobGrowth = 10;

    // Similar roles: same category, grouped by normalized title
    const sameCatSample = await Job.find({ jobCategory }, { jobTitle: 1 }).limit(4000).lean();
    const counts = new Map();
    for (const j of sameCatSample) {
      const t = normalizeJobTitle(j?.jobTitle);
      if (!t) continue;
      const key = t.toLowerCase();
      if (key === normalizedTitle.toLowerCase()) continue;
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    const similarRoles = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);

    const saferCareers = await getSaferCareerOptions({
      jobTitle,
      city,
      jobCategory,
      experience,
      userSkills: userSkills,
      jobType,
      currentRiskScore: riskScore,
    });
    const reskillingPath = buildReskillingPath(missingSkills);

    let reportId;
    try {
      if (userId) {
        const report = await CareerReport.create({
          userId,
          jobTitle,
          city,
          jobType,
          riskScore,
          suggestedCareer: saferCareers[0]?.title || `AI-augmented ${jobTitle}`,
          reskillingPath: reskillingPath.map((s) => s.title || s.description),
        });
        reportId = report._id;
      }
    } catch {
      // Non-fatal – analytics response is still returned
    }

    return res.json({
      reportId,
      jobTitle,
      city,
      jobType: jobType || null,
      riskScore,
      riskLevel,
      skillScore,
      experienceScore,
      demandScore,
      diversityScore,
      jobTypeScore,
      jobDemand: cityJobCount,
      topSkills: marketSkillNames,
      similarRoles,
      jobGrowth,
      marketSkills,
      missingSkills,
      saferCareers,
      reskillingPath,
    });
  } catch (err) {
    console.error("Analyze career error:", err);
    return res.status(500).json({ message: "Failed to analyze career" });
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

// DELETE /api/reports/:id
exports.deleteReport = async (req, res) => {
  try {
    const userId = req.userId;
    const id = req.params.id;

    if (!id) return res.status(400).json({ message: "Report id is required" });

    const deleted = await CareerReport.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return res.status(404).json({ message: "Report not found" });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error("Delete report error:", err);
    return res.status(500).json({ message: "Failed to delete report" });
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

