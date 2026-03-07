const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const sendOTP = require("../utils/sendOTP");
const { EmailConfigError, EmailSendError } = require("../utils/email");

const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET not configured");
  }
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

const ensureUniqueUsername = async (base) => {
  const normalized = (base || "user").toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20) || "user";
  let candidate = normalized;
  let i = 0;
  // Try a few times before falling back to a timestamp suffix
  while (i < 10) {
    // eslint-disable-next-line no-await-in-loop
    const exists = await User.findOne({ username: candidate });
    if (!exists) return candidate;
    i += 1;
    candidate = `${normalized}_${Math.floor(100 + Math.random() * 900)}`;
  }
  return `${normalized}_${Date.now().toString().slice(-6)}`;
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(400).json({ message: "User with this email or username already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName,
      username,
      email,
      password: hashed,
    });

    const token = generateToken(user._id);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ message: "Server error during registration" });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    return res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
};

// POST /api/auth/google
// Expects: { credential } (Google ID token) OR fallback { googleId, email, fullName }
exports.googleLogin = async (req, res) => {
  try {
    const { credential, googleId: fallbackGoogleId, email: fallbackEmail, fullName: fallbackFullName } = req.body;

    let googleId = fallbackGoogleId;
    let email = fallbackEmail;
    let fullName = fallbackFullName;

    if (credential) {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      if (!clientId) {
        return res.status(500).json({ message: "GOOGLE_CLIENT_ID not configured on server" });
      }
      const client = new OAuth2Client(clientId);
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      const payload = ticket.getPayload();
      googleId = payload?.sub;
      email = payload?.email;
      fullName = payload?.name;
    }

    if (!googleId || !email) {
      return res.status(400).json({ message: "Invalid Google login payload" });
    }

    let user = await User.findOne({ email });
    if (!user) {
      const baseUsername = email.split("@")[0];
      user = await User.create({
        fullName: fullName || baseUsername,
        username: await ensureUniqueUsername(baseUsername),
        email,
        googleId,
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    const token = generateToken(user._id);
    return res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Google login error:", err);
    return res.status(500).json({ message: "Server error during Google login" });
  }
};

const RESEND_OTP_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// POST /api/auth/send-otp
exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Email is not registered." });
    }

    if (user.otpSentAt && Date.now() - user.otpSentAt.getTime() < RESEND_OTP_COOLDOWN_MS) {
      return res.status(429).json({ message: "Please wait 60 seconds before resending OTP." });
    }

    const otpPlain = Math.floor(100000 + Math.random() * 900000).toString();
    const salt = await bcrypt.genSalt(10);
    const otpHashed = await bcrypt.hash(otpPlain, salt);
    const expiry = new Date(Date.now() + OTP_EXPIRY_MS);

    user.otp = otpHashed;
    user.otpExpiry = expiry;
    user.otpSentAt = new Date();
    await user.save();

    try {
      // Always send to the user's registered email (dynamic, never hard-coded).
      await sendOTP(user.email, otpPlain);
    } catch (mailErr) {
      // If email delivery fails, invalidate OTP so user doesn't get stuck.
      user.otp = undefined;
      user.otpExpiry = undefined;
      user.otpSentAt = undefined;
      await user.save().catch(() => {});

      if (mailErr instanceof EmailConfigError) {
        return res.status(500).json({ message: "Email service not configured." });
      }
      if (mailErr instanceof EmailSendError) {
        return res.status(500).json({ message: "Failed to send OTP email. Please try again later." });
      }
      return res.status(500).json({ message: "Failed to send OTP email. Please try again later." });
    }

    return res.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error("Send OTP error:", err);
    return res.status(500).json({ message: "Failed to send OTP" });
  }
};

// POST /api/auth/verify-otp
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }
    const otpMatch = await bcrypt.compare(otp, user.otp);
    if (!otpMatch) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    return res.json({ message: "OTP verified successfully" });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return res.status(500).json({ message: "Invalid or expired OTP." });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();
    if (!normalizedEmail || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP and new password are required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }
    const otpMatch = await bcrypt.compare(otp, user.otp);
    if (!otpMatch) {
      return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);
    user.password = hashed;
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpSentAt = undefined;
    await user.save();

    return res.json({ message: "Password successfully updated." });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ message: "Failed to reset password" });
  }
};

