const Checklist = require("../models/Checklist");

const addItem = async (req, res) => {
  const { trip_id, item, category } = req.body;

  if (!trip_id || !item) {
    return res.status(400).json({ message: "trip_id and item are required." });
  }

  try {
    const newItem = await Checklist.create({
      trip_id,
      item,
      category: category || "miscellaneous",
    });

    return res.status(201).json({ message: "Item added.", item: newItem });
  } catch (err) {
    console.error("Add checklist error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getChecklist = async (req, res) => {
  const { tripId } = req.params;

  try {
    const items = await Checklist.find({ trip_id: tripId })
      .sort({ category: 1, createdAt: 1 })
      .lean();

    return res.status(200).json({ checklist: items });
  } catch (err) {
    console.error("Get checklist error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const updateItem = async (req, res) => {
  const { id } = req.params;
  const { is_packed, item, category } = req.body;

  try {
    const updated = await Checklist.findByIdAndUpdate(
      id,
      { is_packed, item, category },
      { new: true, runValidators: true }
    ).lean();

    return res.status(200).json({ message: "Item updated.", item: updated });
  } catch (err) {
    console.error("Update checklist error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteItem = async (req, res) => {
  const { id } = req.params;

  try {
    await Checklist.findByIdAndDelete(id);
    return res.status(200).json({ message: "Item deleted." });
  } catch (err) {
    console.error("Delete checklist error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { addItem, getChecklist, updateItem, deleteItem };