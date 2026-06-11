const mongoose = require("mongoose");

const checklistSchema = new mongoose.Schema(
  {
    trip_id:  { type: mongoose.Schema.Types.ObjectId, ref: "Trip", required: true },
    item:     { type: String, required: true, trim: true },
    category: { type: String, default: "miscellaneous" },
    is_packed:{ type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Checklist", checklistSchema);