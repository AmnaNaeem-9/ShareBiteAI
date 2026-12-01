
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    getMyOrganization,
    createOrganization,
    updateOrganization,
    deleteOrganization,
} = require("../controllers/organizationController");

const router = express.Router();

// All organization routes require authentication
router.use(protect);

// Get logged-in user's organization
router.get("/my", getMyOrganization);

// Create organization profile
router.post("/", createOrganization);

// Update organization profile
router.put("/my", updateOrganization);

// Delete organization profile
router.delete("/my", deleteOrganization);

module.exports = router;
