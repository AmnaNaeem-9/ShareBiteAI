
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
    getDonorMatches,
    getRecipientMatches,
} = require("../controllers/matchingController");

const router = express.Router();

// All matching routes require authentication.
router.use(protect);

// Donors can find suitable recipient organizations.
router.get(
    "/donor",
    authorize("donor"),
    getDonorMatches
);

// Recipients can find suitable available donations.
router.get(
    "/recipient",
    authorize("recipient"),
    getRecipientMatches
);

module.exports = router;
