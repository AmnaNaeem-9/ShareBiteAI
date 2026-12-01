
const express = require("express");

const {
    register,
    login,
    getMe,
    logout,
    forgotPassword,
    resetPassword,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");

const {
    registerSchema,
    loginSchema,
} = require("../validators/authValidator");

const router = express.Router();

// Public routes
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// Password recovery routes (Public)
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected route
router.get("/me", protect, getMe);

// Logout
router.post("/logout", logout);

module.exports = router;
