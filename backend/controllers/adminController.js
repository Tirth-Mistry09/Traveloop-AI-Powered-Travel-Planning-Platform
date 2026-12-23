const User     = require("../models/User");
const Trip     = require("../models/Trip");
const Stop     = require("../models/Stop");
const Activity = require("../models/Activity");

const getStats = async (req, res) => {
  try {
    // Basic counts
    const total_users      = await User.countDocuments();
    const total_trips      = await Trip.countDocuments();
    const total_stops      = await Stop.countDocuments();
    const total_activities = await Activity.countDocuments();

    // Top cities
    const topCities = await Stop.aggregate([
      { $group: { _id: { city: "$city", country: "$country" }, visit_count: { $sum: 1 } } },
      { $sort: { visit_count: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, city: "$_id.city", country: "$_id.country", visit_count: 1 } },
    ]);

    // Recent 5 trips with user info
    const recentTripsRaw = await Trip.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user_id", "name email")
      .lean();

    const recentTrips = recentTripsRaw.map((t) => ({
      id:        t._id,
      name:      t.name,
      status:    t.status,
      createdAt: t.createdAt,
      user_name: t.user_id?.name  || "Unknown",
      email:     t.user_id?.email || "Unknown",
    }));

    // Budget stats from activities
    const budgetAgg = await Activity.aggregate([
      {
        $group: {
          _id:              null,
          total_revenue:    { $sum: "$cost" },
          avg_activity_cost:{ $avg: "$cost" },
        },
      },
    ]);

    const budget_stats = budgetAgg.length > 0
      ? { total_revenue: budgetAgg[0].total_revenue, avg_activity_cost: budgetAgg[0].avg_activity_cost }
      : { total_revenue: 0, avg_activity_cost: 0 };

    // Trips per month (last 6 months)
    const tripsPerMonthRaw = await Trip.aggregate([
      {
        $group: {
          _id:   { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
          minDate: { $min: "$createdAt" },
        },
      },
      { $sort: { minDate: -1 } },
      { $limit: 6 },
    ]);

    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const trips_per_month = tripsPerMonthRaw
      .map((r) => ({
        month: `${monthNames[r._id.month - 1]} ${r._id.year}`,
        count: r.count,
      }))
      .reverse();

    return res.status(200).json({
      total_users,
      total_trips,
      total_stops,
      total_activities,
      top_cities:      topCities,
      recent_trips:    recentTrips,
      budget_stats,
      trips_per_month,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { getStats };