const express = require("express");
const router = express.Router();

const {
  getTopSkills,
  getJobsByCity,
  getJobsByCategory,
  getAutomationRisk,
  getPlatformStats,
} = require("../controllers/analyticsController");

router.get("/top-skills", getTopSkills);
router.get("/jobs-by-city", getJobsByCity);
router.get("/jobs-by-category", getJobsByCategory);
router.get("/automation-risk", getAutomationRisk);
router.get("/platform-stats", getPlatformStats);

module.exports = router;

