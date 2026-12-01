
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    getSettings,
    updateSettings,
} = require("../controllers/settingsController");

const router = express.Router();

// All settings routes require authentication
router.use(protect);

// Get logged-in user's settings
router.get("/", getSettings);

// Update logged-in user's settings
router.put("/", updateSettings);

module.exports = router;
