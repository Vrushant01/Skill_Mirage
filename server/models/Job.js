const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    experienceRequired: { type: String, required: true, trim: true },
    salary: { type: String, trim: true }, // optional; free-form like "10-15 LPA"
    skills: [{ type: String, trim: true }],
    jobDescription: { type: String, required: true, trim: true },
    postedDate: { type: Date, required: true },
    jobCategory: {
      type: String,
      enum: [
        "Software",
        "Data",
        "Marketing",
        "Support",
        "Technology",
        "Finance",
        "Healthcare",
        "Sales",
        "Customer Support",
        "HR",
        "Manufacturing",
        "Education",
        "Other",
      ],
      required: true,
      trim: true,
    },
    source: {
      type: String,
      enum: ["Naukri", "LinkedIn", "Indeed", "API", "Naukri RSS", "Dataset", "Google Jobs", "Kaggle Dataset", "Other"],
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

// Indexes for fast analytics queries
jobSchema.index({ jobTitle: 1 });
jobSchema.index({ city: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ jobTitle: 1, city: 1 });
jobSchema.index({ jobTitle: 1, city: 1, postedDate: 1 });
jobSchema.index({ jobCategory: 1 });

module.exports = mongoose.model("Job", jobSchema);

