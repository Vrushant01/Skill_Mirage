const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  analyzeJob,
  analyzeCareer,
  getReskillingRoadmap,
  getReports,
  deleteReport,
  saveSearch,
  getSearchHistory,
} = require("../controllers/analysisController");

router.post("/analyze", authMiddleware, analyzeJob);
router.post("/analyze-career", authMiddleware, analyzeCareer);
router.post("/reskilling-roadmap", authMiddleware, getReskillingRoadmap);
router.get("/reports", authMiddleware, getReports);
router.delete("/reports/:id", authMiddleware, deleteReport);
router.post("/search", authMiddleware, saveSearch);
router.get("/search", authMiddleware, getSearchHistory);

module.exports = router;

