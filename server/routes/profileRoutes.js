const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getProfile,
  updateProfile,
  uploadAvatar,
  avatarUploadMiddleware,
} = require("../controllers/profileController");

router.get("/", authMiddleware, getProfile);
router.put("/", authMiddleware, updateProfile);
router.post("/avatar", authMiddleware, avatarUploadMiddleware, uploadAvatar);

module.exports = router;

