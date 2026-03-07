const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    username: { type: String, required: true, trim: true, unique: true },
    email: { type: String, required: true, trim: true, unique: true, lowercase: true },
    password: { type: String }, // optional when using Google OAuth
    googleId: { type: String },
    otp: { type: String }, // hashed OTP for password reset
    otpExpiry: { type: Date },
    otpSentAt: { type: Date }, // for 60s resend cooldown
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

module.exports = mongoose.model("User", userSchema);

