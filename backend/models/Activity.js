const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    stop_id:       { type: mongoose.Schema.Types.ObjectId, ref: "Stop", required: true },
    name:          { type: String, required: true, trim: true },
    type: {
      type:    String,
      enum:    ["transport", "stay", "meals", "activities", "miscellaneous"],
      default: "activities",
    },
    cost:          { type: Number, default: 0 },
    duration:      { type: String, default: null },
    activity_date: { type: Date,   default: null },
    start_time:    { type: String, default: null },
    notes:         { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);