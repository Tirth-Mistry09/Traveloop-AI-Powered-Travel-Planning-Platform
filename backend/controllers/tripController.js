const Trip = require("../models/Trip");
const Stop = require("../models/Stop");

const createTrip = async (req, res) => {
  const { name, description, total_budget, start_date, end_date, cover_image } = req.body;
  const user_id = req.user.id;

  if (!name) {
    return res.status(400).json({ message: "Trip name is required." });
  }

  try {
    const trip = await Trip.create({
      user_id,
      name,
      description:  description  || null,
      total_budget: total_budget || 0,
      start_date:   start_date   || null,
      end_date:     end_date     || null,
      cover_image:  cover_image  || null,
    });

    return res.status(201).json({ message: "Trip created.", trip });
  } catch (err) {
    console.error("Create trip error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getAllTrips = async (req, res) => {
  const user_id = req.user.id;

  try {
    const trips = await Trip.find({ user_id }).sort({ createdAt: -1 }).lean();

    // Attach stop_count for each trip (mirrors the original subquery)
    const tripsWithCount = await Promise.all(
      trips.map(async (trip) => {
        const stop_count = await Stop.countDocuments({ trip_id: trip._id });
        return { ...trip, id: trip._id, stop_count };
      })
    );

    return res.status(200).json({ trips: tripsWithCount });
  } catch (err) {
    console.error("Get trips error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getTripById = async (req, res) => {
  const { id }  = req.params;
  const user_id = req.user.id;

  try {
    const trip = await Trip.findOne({ _id: id, user_id }).lean();
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    return res.status(200).json({ trip: { ...trip, id: trip._id } });
  } catch (err) {
    console.error("Get trip error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const updateTrip = async (req, res) => {
  const { id }  = req.params;
  const user_id = req.user.id;
  const { name, description, total_budget, start_date, end_date, cover_image, status } = req.body;

  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: id, user_id },
      { name, description, total_budget, start_date, end_date, cover_image, status },
      { new: true, runValidators: true }
    ).lean();

    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    return res.status(200).json({ message: "Trip updated.", trip: { ...trip, id: trip._id } });
  } catch (err) {
    console.error("Update trip error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteTrip = async (req, res) => {
  const { id }  = req.params;
  const user_id = req.user.id;

  try {
    const trip = await Trip.findOneAndDelete({ _id: id, user_id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    return res.status(200).json({ message: "Trip deleted." });
  } catch (err) {
    console.error("Delete trip error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { createTrip, getAllTrips, getTripById, updateTrip, deleteTrip };