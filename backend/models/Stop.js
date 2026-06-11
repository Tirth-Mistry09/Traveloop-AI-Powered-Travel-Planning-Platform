const mongoose = require("mongoose");

const stopSchema = new mongoose.Schema(
  {
    trip_id:      { type: mongoose.Schema.Types.ObjectId, ref: "Trip", required: true },
    city:         { type: String, required: true, trim: true },
    country:      { type: String, required: true, trim: true },
    arrival_date: { type: Date,   default: null },
    leave_date:   { type: Date,   default: null },
    order_index:  { type: Number, default: 0 },
    notes:        { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Stop", stopSchema);