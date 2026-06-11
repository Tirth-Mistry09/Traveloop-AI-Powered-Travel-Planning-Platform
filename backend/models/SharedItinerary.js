const mongoose = require("mongoose");

const sharedItinerarySchema = new mongoose.Schema(
  {
    trip_id:    { type: mongoose.Schema.Types.ObjectId, ref: "Trip", required: true },
    share_code: { type: String, required: true, unique: true },
    is_active:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SharedItinerary", sharedItinerarySchema);