const Trip     = require("../models/Trip");
const Stop     = require("../models/Stop");
const Activity = require("../models/Activity");

const getBudget = async (req, res) => {
  const { tripId } = req.params;

  try {
    const trip = await Trip.findById(tripId).lean();
    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    // Get all stop IDs for this trip
    const stops   = await Stop.find({ trip_id: tripId }).lean();
    const stopIds = stops.map((s) => s._id);

    // Aggregate activities for these stops
    const categoryAgg = await Activity.aggregate([
      { $match: { stop_id: { $in: stopIds } } },
      { $group: { _id: "$type", total: { $sum: "$cost" } } },
    ]);

    const totalAgg = await Activity.aggregate([
      { $match: { stop_id: { $in: stopIds } } },
      { $group: { _id: null, total_spent: { $sum: "$cost" } } },
    ]);

    const totalSpent  = totalAgg.length > 0 ? parseFloat(totalAgg[0].total_spent) : 0;
    const totalBudget = parseFloat(trip.total_budget) || 0;
    const remaining   = totalBudget - totalSpent;

    const start    = new Date(trip.start_date);
    const end      = new Date(trip.end_date);
    const diffDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    const avgPerDay = totalSpent / diffDays;

    const breakdown = {
      transport:     0,
      stay:          0,
      meals:         0,
      activities:    0,
      miscellaneous: 0,
    };

    categoryAgg.forEach((row) => {
      if (breakdown.hasOwnProperty(row._id)) {
        breakdown[row._id] = parseFloat(row.total);
      }
    });

    return res.status(200).json({
      trip_name:      trip.name,
      total_budget:   totalBudget,
      total_spent:    totalSpent,
      remaining,
      avg_per_day:    parseFloat(avgPerDay.toFixed(2)),
      is_over_budget: totalSpent > totalBudget,
      breakdown,
    });
  } catch (err) {
    console.error("Budget error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { getBudget };