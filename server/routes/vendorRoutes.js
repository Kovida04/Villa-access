const express = require("express");
const { listVendors, requestContact, getAdminPendingRequests, getAdminPastRequests, reviewContactRequest, getMyContacts, updateOutcome } = require("../controllers/vendorController");
const auth = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/list", auth, listVendors);
router.post("/request", auth, requestContact);
router.get("/requests", auth, checkRole("admin"), getAdminPendingRequests);
router.get("/past-requests", auth, checkRole("admin"), getAdminPastRequests);
router.put("/review", auth, checkRole("admin"), reviewContactRequest);
router.get("/my-contacts", auth, getMyContacts);
router.put("/outcome", auth, updateOutcome);

module.exports = router;
