
const express = require("express");

const {
    createRequest,
    approveRequest,
    rejectRequest,
    getReceivedRequests,
    getMyRequests,
} = require("../controllers/requestController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const { requestSchema } = require("../validators/requestValidator");

const router = express.Router();

// All request routes require authentication
router.use(protect);


// Recipient submits a donation request
router.post(
    "/",
    authorize("recipient"),
    validate(requestSchema),
    createRequest
);

// Donor views requests received
router.get(
    "/received",
    authorize("donor"),
    getReceivedRequests
);

// Recipient views submitted requests
router.get(
    "/my",
    authorize("recipient"),
    getMyRequests
);

// Donor approves a donation request
router.patch(
    "/:id/approve",
    authorize("donor"),
    approveRequest
);

// Donor rejects a donation request
router.patch(
    "/:id/reject",
    authorize("donor"),
    rejectRequest
);

module.exports = router;
