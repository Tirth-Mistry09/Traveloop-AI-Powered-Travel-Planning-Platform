const SharedItinerary = require("../models/SharedItinerary");
const Stop            = require("../models/Stop");
const Activity        = require("../models/Activity");
const crypto          = require("crypto");

const shareTrip = async (req, res) => {
  const { tripId } = req.params;

  try {
    const existing = await SharedItinerary.findOne({ trip_id: tripId });

    if (existing) {
      return res.status(200).json({
        message:    "Share link already exists.",
        share_code: existing.share_code,
        share_url:  `${req.protocol}://${req.get("host")}/share/${existing.share_code}`,
      });
    }

    const share_code = crypto.randomBytes(16).toString("hex");
    await SharedItinerary.create({ trip_id: tripId, share_code });

    return res.status(201).json({
      message:    "Itinerary shared successfully.",
      share_code,
      share_url:  `${req.protocol}://${req.get("host")}/share/${share_code}`,
    });
  } catch (err) {
    console.error("Share error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getPublicItinerary = async (req, res) => {
  const { shareCode } = req.params;

  try {
    const shared = await SharedItinerary.findOne({ share_code: shareCode, is_active: true })
      .populate({
        path:     "trip_id",
        populate: { path: "user_id", select: "name" },
      })
      .lean();

    if (!shared) {
      return res.status(404).json({ message: "Shared itinerary not found or inactive." });
    }

    const trip       = shared.trip_id;
    const owner_name = trip.user_id?.name || "Unknown";

    const stops = await Stop.find({ trip_id: trip._id })
      .sort({ order_index: 1 })
      .lean();

    for (const stop of stops) {
      stop.activities = await Activity.find({ stop_id: stop._id })
        .sort({ activity_date: 1, start_time: 1 })
        .lean();
    }

    return res.status(200).json({ trip: { ...trip, owner_name }, stops });
  } catch (err) {
    console.error("Public itinerary error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { shareTrip, getPublicItinerary };