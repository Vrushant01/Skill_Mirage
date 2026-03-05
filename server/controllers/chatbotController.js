const Groq = require("groq-sdk");
const jwt = require("jsonwebtoken");
const CareerReport = require("../models/CareerReport");
const JobSearchHistory = require("../models/JobSearchHistory");
const Profile = require("../models/Profile");

let groqClient;

const getClient = () => {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not configured in server/.env");
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
};

const buildContextFromDb = async (userId) => {
  const matchStage = userId ? { userId } : {};

  const [jobCounts, recentReports, profile] = await Promise.all([
    JobSearchHistory.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { jobTitle: "$jobTitle", city: "$city" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    CareerReport.find(matchStage).sort({ createdAt: -1 }).limit(5).lean(),
    userId ? Profile.findOne({ userId }).lean() : null,
  ]);

  const searchesText =
    jobCounts.length === 0
      ? "User has not searched for any jobs yet."
      : jobCounts
          .map(
            (j) =>
              `${j._id.jobTitle} in ${j._id.city}: ${j.count} recent searches`
          )
          .join("; ");

  const reportsText =
    recentReports.length === 0
      ? "No prior career reports available."
      : recentReports
          .map(
            (r) =>
              `${r.jobTitle} in ${r.city} had AI risk score ${r.riskScore}/100; suggested career: ${
                r.suggestedCareer || "N/A"
              }; reskilling topics: ${(r.reskillingPath || []).join(", ")}`
          )
          .join(" || ");

  const profileText = profile
    ? `User profile: city=${profile.city || "unknown"}, current job=${
        profile.currentJobTitle || "unknown"
      }, experience=${profile.experience || "unknown"}, skills=${(
        profile.skills || []
      ).join(", ") || "none"}.`
    : userId
    ? "No detailed user profile stored."
    : "No specific user profile; using aggregate market data.";

  return `Job search history: ${searchesText}\nRecent career reports: ${reportsText}\n${profileText}`;
};

// POST /api/chatbot and /api/chat
// Body: { message?: string, question?: string, history?: { role: "user" | "assistant"; content: string }[] }
exports.handleChat = async (req, res) => {
  try {
    const { question, message, history } = req.body || {};

    const userQuestionRaw =
      typeof message === "string" && message.trim().length > 0
        ? message
        : typeof question === "string"
        ? question
        : "";

    if (!userQuestionRaw) {
      return res
        .status(400)
        .json({ message: "message or question is required in request body" });
    }

    let userId = req.userId;

    // Optionally extract userId from JWT if Authorization header is present
    if (!userId && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;
      const secret = process.env.JWT_SECRET;

      if (token && secret) {
        try {
          const decoded = jwt.verify(token, secret);
          userId = decoded.id;
        } catch {
          // ignore invalid token
        }
      }
    }

    const client = getClient();

    const dbContext = await buildContextFromDb(userId);

    const hasHindiChars = /[\u0900-\u097F]/.test(userQuestionRaw);

    const systemPrompt =
      "You are the AI assistant for Skills Mirage, a workforce intelligence platform. " +
      "You only answer questions about careers, jobs, job opportunities in cities, job market trends, technology job futures, skills required for jobs, AI automation risk, reskilling paths, and career transitions. " +
      "Your answers must be short, clear and helpful: strictly 2–4 sentences, no long paragraphs. " +
      "Always respond in the same language as the user's question (Hindi or English) and keep the tone simple, friendly and practical, like a smart career guide. " +
      "If the question is unrelated to careers, jobs, skills, technology or the job market (for example cricket scores, history, random facts, jokes, or general trivia), DO NOT answer it. Instead, politely refuse in a slightly funny way with at least one appropriate emoji, and gently invite the user to ask about careers or technology again. " +
      "Always ground relevant answers in the job and career data provided in the database context and combine it with general labour market knowledge when helpful.\n" +
      (hasHindiChars
        ? "User asked in Hindi. Reply fully in natural, friendly Hindi.\n"
        : "User asked in English. Reply in clear, practical English.\n") +
      `\nDatabase context (MongoDB job and career data):\n${dbContext}\n` +
      "Before you answer, first think step-by-step:\n" +
      "1) Decide if the user question is about careers, jobs, job opportunities in cities, job market trends, technology jobs, skills, AI automation risk, reskilling, or career transitions.\n" +
      "2) If it IS related, answer in 2–4 concise sentences using the database context plus any useful general knowledge.\n" +
      "3) If it is NOT related, do not answer the content of the question; instead, give a short, slightly funny refusal with an emoji, in the same language as the user, saying you can only help with careers, jobs, skills, technology or job market insights.\n";

    const groqMessages = [
      { role: "system", content: systemPrompt },
      ...(Array.isArray(history)
        ? history
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.content }))
        : []),
      { role: "user", content: userQuestionRaw },
    ];

    const completion = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: groqMessages,
    });

    const answer =
      completion.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response.";

    return res.json({ answer });
  } catch (err) {
    console.error("Chatbot error:", err);
    return res.status(500).json({
      error: err.message || "Failed to get response from chatbot",
    });
  }
};

