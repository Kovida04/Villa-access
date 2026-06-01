const express = require("express");
const { register, login, getCategories, getRolesList, addRole, adminCreateUser, forgotPassword, getUsers, editUser, removeUser, getActivityStats, adminResetPassword } = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/categories", getCategories);
router.post("/forgot-password", forgotPassword);

router.get("/roles", getRolesList);
router.post("/roles", auth, checkRole("admin"), addRole);
router.post("/admin/create-user", auth, checkRole("admin"), adminCreateUser);
router.get("/admin/users", auth, checkRole("admin"), getUsers);
router.put("/admin/users/:id", auth, checkRole("admin"), editUser);
router.delete("/admin/users/:id", auth, checkRole("admin"), removeUser);
router.get("/admin/activity-stats", auth, checkRole("admin"), getActivityStats);
router.put("/admin/users/:id/reset-password", auth, checkRole("admin"), adminResetPassword);

module.exports = router;
