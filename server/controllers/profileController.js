const Profile = require("../models/Profile");
const User = require("../models/User");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "..", "uploads", "avatars");
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `${req.userId || "user"}-${Date.now()}${ext}`);
  },
});

const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  },
});

exports.avatarUploadMiddleware = avatarUpload.single("avatar");

// GET /api/profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.userId;

    let profile = await Profile.findOne({ userId });
    if (!profile) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      profile = await Profile.create({
        userId,
        city: "",
        currentJobTitle: "",
        experience: "",
        skills: [],
        profilePicture: "",
      });
    }

    return res.json(profile);
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ message: "Failed to get profile" });
  }
};

// POST /api/profile/avatar
exports.uploadAvatar = async (req, res) => {
  try {
    const userId = req.userId;
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const relativePath = `/uploads/avatars/${req.file.filename}`;

    const profile = await Profile.findOneAndUpdate(
      { userId },
      { $set: { profilePicture: relativePath } },
      { new: true, upsert: true }
    );

    return res.json({
      profile,
      profilePicture: relativePath,
    });
  } catch (err) {
    console.error("Upload avatar error:", err);
    return res.status(500).json({ message: "Failed to upload profile picture" });
  }
};

// PUT /api/profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { fullName, username, city, currentJobTitle, experience, skills, profilePicture } = req.body;

    // Update basic profile document
    const profileUpdate = { city, currentJobTitle, experience, profilePicture };
    if (Array.isArray(skills)) {
      profileUpdate.skills = skills;
    }

    const profile = await Profile.findOneAndUpdate(
      { userId },
      { $set: profileUpdate },
      { new: true, upsert: true }
    );

    // Optionally update core user fields (fullName / username)
    let user = await User.findById(userId);
    if (user) {
      if (typeof fullName === "string" && fullName.trim()) {
        user.fullName = fullName.trim();
      }
      if (typeof username === "string" && username.trim()) {
        user.username = username.trim();
      }
      await user.save();
    }

    return res.json({
      profile,
      user: user
        ? {
            id: user._id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            createdAt: user.createdAt,
          }
        : null,
    });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ message: "Failed to update profile" });
  }
};

