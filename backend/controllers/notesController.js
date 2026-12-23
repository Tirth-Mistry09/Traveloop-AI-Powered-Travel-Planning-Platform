const Note = require("../models/Note");

const createNote = async (req, res) => {
  const { trip_id, title, content } = req.body;

  if (!trip_id || !content) {
    return res.status(400).json({ message: "trip_id and content are required." });
  }

  try {
    const note = await Note.create({
      trip_id,
      title:   title || "Untitled Note",
      content,
    });

    return res.status(201).json({ message: "Note created.", note });
  } catch (err) {
    console.error("Create note error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const getNotesByTrip = async (req, res) => {
  const { tripId } = req.params;

  try {
    const notes = await Note.find({ trip_id: tripId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ notes });
  } catch (err) {
    console.error("Get notes error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const updateNote = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  try {
    const updated = await Note.findByIdAndUpdate(
      id,
      { title, content },
      { new: true, runValidators: true }
    ).lean();

    return res.status(200).json({ message: "Note updated.", note: updated });
  } catch (err) {
    console.error("Update note error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

const deleteNote = async (req, res) => {
  const { id } = req.params;

  try {
    await Note.findByIdAndDelete(id);
    return res.status(200).json({ message: "Note deleted." });
  } catch (err) {
    console.error("Delete note error:", err);
    return res.status(500).json({ message: "Server error." });
  }
};

module.exports = { createNote, getNotesByTrip, updateNote, deleteNote };