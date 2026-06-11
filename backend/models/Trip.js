const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    user_id:      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name:         { type: String, required: true, trim: true },
    description:  { type: String, default: null },
    total_budget: { type: Number, default: 0 },
    start_date:   { type: Date,   default: null },
    end_date:     { type: Date,   default: null },
    cover_image:  { type: String, default: null },
    status: {
      type:    String,
      enum:    ["planning", "ongoing", "completed"],
      default: "planning",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trip", tripSchema);