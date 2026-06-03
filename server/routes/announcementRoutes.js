const express = require("express");
const { getAnnouncements, createAnnouncement, deleteAnnouncement } = require("../controllers/announcementController");
const auth = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", getAnnouncements);
router.post("/", auth, checkRole(["admin", "family"]), createAnnouncement);
router.delete("/:id", auth, checkRole(["admin", "family"]), deleteAnnouncement);

module.exports = router;
