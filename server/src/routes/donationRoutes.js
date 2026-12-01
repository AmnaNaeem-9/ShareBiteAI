
const express = require("express");

const {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    getDonationById,
    updateDonation,
    cancelDonation,
} = require("../controllers/donationController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const upload = require("../middleware/uploadMiddleware");

const {
    donationSchema,
    updateDonationSchema,
} = require("../validators/donationValidator");

const router = express.Router();

// All donation routes require authentication
router.use(protect);

// Create donation (Donor only)
router.post(
    "/",
    authorize("donor"),
    upload.single("image"),
    validate(donationSchema),
    createDonation
);

// Get available donations (Recipient only)
router.get(
    "/",
    authorize("recipient"),
    getAvailableDonations
);

// Get logged-in donor's donations
router.get(
    "/my",
    authorize("donor"),
    getMyDonations
);

// Get a single donation
router.get("/:id", getDonationById);

// Update donation (Donor only)
router.put(
    "/:id",
    authorize("donor"),
    upload.single("image"),
    validate(updateDonationSchema),
    updateDonation
);

// Cancel donation (Donor only)
router.patch(
    "/:id/cancel",
    authorize("donor"),
    cancelDonation
);

module.exports = router;
