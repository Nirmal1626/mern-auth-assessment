const express = require("express");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");
const {
  signupValidators,
  loginValidators,
  signup,
  login,
  refresh,
  logout,
  me,
  dashboard,
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signupValidators, validate, signup);
router.post("/login", loginValidators, validate, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.get("/dashboard", requireAuth, dashboard);

module.exports = router;
