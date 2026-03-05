const mongoose = require("mongoose");

const jobSearchHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobTitle: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    searchedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
  }
);

module.exports = mongoose.model("JobSearchHistory", jobSearchHistorySchema);

