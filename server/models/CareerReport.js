const mongoose = require("mongoose");

const careerReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobTitle: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    jobType: { type: String, trim: true },
    riskScore: { type: Number, required: true },
    suggestedCareer: { type: String, trim: true },
    reskillingPath: [{ type: String, trim: true }],
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

module.exports = mongoose.model("CareerReport", careerReportSchema);

