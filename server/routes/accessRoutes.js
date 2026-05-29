const express = require("express");
const { requestAccess, getRequests, reviewRequest, getGraphData } = require("../controllers/accessController");
const auth = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/request", auth, requestAccess);
router.get("/requests", auth, checkRole("admin"), getRequests);
router.put("/review", auth, checkRole("admin"), reviewRequest);
router.get("/graph", auth, checkRole("admin"), getGraphData);

module.exports = router;
