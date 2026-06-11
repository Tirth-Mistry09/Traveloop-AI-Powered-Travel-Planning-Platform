const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    trip_id: { type: mongoose.Schema.Types.ObjectId, ref: "Trip", required: true },
    title:   { type: String, default: "Untitled Note" },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Note", noteSchema);