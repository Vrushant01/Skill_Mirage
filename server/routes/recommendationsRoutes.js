const express = require("express");
const router = express.Router();

const {
  getJobTitleSuggestions,
  getCitySuggestions,
  getSkillSuggestions,
  getJobTypeSuggestions,
  getAnalyzeInsights,
} = require("../controllers/recommendationsController");

router.get("/job-titles", getJobTitleSuggestions);
router.get("/cities", getCitySuggestions);
router.get("/skills", getSkillSuggestions);
router.get("/job-types", getJobTypeSuggestions);
router.get("/insights", getAnalyzeInsights);

module.exports = router;

