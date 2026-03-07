const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");


import cors from "cors";

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://skills-mirage.vercel.app",
      "https://skills-mirage-em78b1bly-dailydoseofmotivation69-6751s-projects.vercel.app"
    ],
    credentials: true
  })
);

dotenv.config();

if (!process.env.GROQ_API_KEY) {
  console.warn("[startup] GROQ_API_KEY is NOT set in server/.env");
} else {
  console.log("[startup] GROQ_API_KEY loaded for chatbot use");
}

const app = express();

// Core middleware
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS not allowed from origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());

// Static files for uploaded assets (e.g., profile pictures)
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Database
connectDB();

// Routes
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const recommendationsRoutes = require("./routes/recommendationsRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api", analysisRoutes); // /api/analyze, /api/reports, /api/search
app.use("/api/analytics", analyticsRoutes);
app.use("/api/recommendations", recommendationsRoutes);
// Support both /api/chatbot and /api/chat for compatibility
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/chat", chatbotRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "skills-mirage-backend" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Skills Mirage backend running on port ${PORT}`);
});

