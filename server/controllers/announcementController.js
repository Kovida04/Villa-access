const Announcement = require("../models/announcementModel");

const getAnnouncements = async (req, res) => {
  try {
    const data = await Announcement.find().sort({ createdAt: -1 });
    res.json(data);
  } catch(e) { res.status(500).json({ error: e.message }); }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, content } = req.body;
    const ann = await Announcement.create({ title, content });
    res.json(ann);
  } catch(e) { res.status(500).json({ error: e.message }); }
};

const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch(e) { res.status(500).json({ error: e.message }); }
};

module.exports = { getAnnouncements, createAnnouncement, deleteAnnouncement };
