const Stop = require("../models/Stop");

const createStop = async (req, res) => {
  const { trip_id, city, country, arrival_date, leave_date, order_index, notes } = req.body;

  if (!trip_id || !city || !country) {
    return res.status(400).json({ message: "trip_id, city, and country are required." });
  }

  try {
    const stop = await Stop.create({
      trip_id,
      city,
      country,
      arrival_date: arrival_date || null,
      leave_date:   leave_date   || null,
      order_index:  order_index  || 0,
      notes:        notes        || null,
    });

    return res.status(201).json({ message: "Stop added.", stop });
  } catch (err) {
    console.error("Create stop error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getStopsByTrip = async (req, res) => {
  const { tripId } = req.params;

  try {
    const stops = await Stop.find({ trip_id: tripId }).sort({ order_index: 1 }).lean();
    return res.status(200).json({ stops });
  } catch (err) {
    console.error("Get stops error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteStop = async (req, res) => {
  const { id } = req.params;

  try {
    await Stop.findByIdAndDelete(id);
    return res.status(200).json({ message: "Stop deleted." });
  } catch (err) {
    console.error("Delete stop error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { createStop, getStopsByTrip, deleteStop };