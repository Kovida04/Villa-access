const express = require("express");
const { register, login, getCategories } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/categories", getCategories);

module.exports = router;
