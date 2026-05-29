const express = require("express");
const { getVillaData, getRawVillaData, updateVillaData } = require("../controllers/villaController");
const auth = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", getVillaData);
router.get("/raw/:type", auth, checkRole("admin"), getRawVillaData);
router.put("/:type", auth, checkRole("admin"), updateVillaData);

module.exports = router;
