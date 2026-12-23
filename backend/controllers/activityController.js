const Activity = require("../models/Activity");

const createActivity = async (req, res) => {
  const { stop_id, name, type, cost, duration, activity_date, start_time, notes } = req.body;

  if (!stop_id || !name) {
    return res.status(400).json({ message: "stop_id and name are required." });
  }

  try {
    const activity = await Activity.create({
      stop_id,
      name,
      type:          type          || "activities",
      cost:          cost          || 0,
      duration:      duration      || null,
      activity_date: activity_date || null,
      start_time:    start_time    || null,
      notes:         notes         || null,
    });

    return res.status(201).json({ message: "Activity added.", activity });
  } catch (err) {
    console.error("Create activity error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getActivitiesByStop = async (req, res) => {
  const { stopId } = req.params;

  try {
    const activities = await Activity.find({ stop_id: stopId })
      .sort({ activity_date: 1, start_time: 1 })
      .lean();

    return res.status(200).json({ activities });
  } catch (err) {
    console.error("Get activities error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteActivity = async (req, res) => {
  const { id } = req.params;

  try {
    await Activity.findByIdAndDelete(id);
    return res.status(200).json({ message: "Activity deleted." });
  } catch (err) {
    console.error("Delete activity error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { createActivity, getActivitiesByStop, deleteActivity };