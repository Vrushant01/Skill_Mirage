const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  analyzeJob,
  getReports,
  saveSearch,
  getSearchHistory,
} = require("../controllers/analysisController");

router.post("/analyze", authMiddleware, analyzeJob);
router.get("/reports", authMiddleware, getReports);
router.post("/search", authMiddleware, saveSearch);
router.get("/search", authMiddleware, getSearchHistory);

module.exports = router;

