
const mongoose = require("mongoose");

const DonationRequest = require("../models/DonationRequest");
const Donation = require("../models/Donation");

// Validate MongoDB ObjectId
const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Recipient requests an available donation
const createRequest = async (req, res, next) => {
    try {
        const { donationId, message } = req.body;

        if (!isValidId(donationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID.",
            });
        }

        const donation = await Donation.findOne({
            _id: donationId,
            status: "available",
            collectionDeadline: { $gt: new Date() },
        });

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found or no longer available.",
            });
        }

        if (donation.donor.toString() === req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot request your own donation.",
            });
        }

        const existingRequest = await DonationRequest.findOne({
            donation: donationId,
            recipient: req.user.id,
            status: { $in: ["pending", "approved"] },
        });

        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "You have already requested this donation.",
            });
        }

        const request = await DonationRequest.create({
            donation: donationId,
            donor: donation.donor,
            recipient: req.user.id,
            message: message || "",
            requestedQuantity: donation.quantity,
            status: "pending",
        });

        return res.status(201).json({
            success: true,
            message: "Donation request submitted successfully.",
            request,
        });

    } catch (error) {
        // Handle duplicate requests caused by simultaneous submissions
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already requested this donation.",
            });
        }

        next(error);
    }
};


// Donor approves a donation request
const approveRequest = async (req, res, next) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid request ID.",
        });
    }

    const session = await mongoose.startSession();

    let result = null;

    try {
        await session.withTransaction(async () => {
            // Find a pending request belonging to this donor
            const request = await DonationRequest.findOne({
                _id: req.params.id,
                donor: req.user.id,
                status: "pending",
            }).session(session);

            if (!request) {
                result = { type: "not_found" };
                return;
            }

            // Reserve the donation only if it is still available
            const donation = await Donation.findOneAndUpdate(
                {
                    _id: request.donation,
                    donor: req.user.id,
                    status: "available",
                    collectionDeadline: { $gt: new Date() },
                },
                {
                    $set: { status: "reserved" },
                },
                {
                    new: true,
                    session,
                }
            );

            if (!donation) {
                result = { type: "unavailable" };
                return;
            }

            // Approve the selected request
            request.status = "approved";
            await request.save({ session });

            // Reject all other pending requests for this donation
            await DonationRequest.updateMany(
                {
                    donation: request.donation,
                    _id: { $ne: request._id },
                    status: "pending",
                },
                {
                    $set: { status: "rejected" },
                },
                { session }
            );

            result = {
                type: "approved",
                request,
                donation,
            };
        });

        if (result?.type === "not_found") {
            return res.status(404).json({
                success: false,
                message: "Pending donation request not found.",
            });
        }

        if (result?.type === "unavailable") {
            return res.status(409).json({
                success: false,
                message: "This donation is no longer available.",
            });
        }

        if (!result || result.type !== "approved") {
            return res.status(500).json({
                success: false,
                message: "Unable to approve donation request.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Donation request approved successfully.",
            request: result.request,
            donation: result.donation,
        });

    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};


// Donor rejects a donation request
const rejectRequest = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID.",
            });
        }

        const request = await DonationRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                donor: req.user.id,
                status: "pending",
            },
            {
                $set: { status: "rejected" },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Pending donation request not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Donation request rejected successfully.",
            request,
        });

    } catch (error) {
        next(error);
    }
};


// Get all requests received by the logged-in donor
const getReceivedRequests = async (req, res, next) => {
    try {
        const requests = await DonationRequest.find({
            donor: req.user.id,
        })
            .populate("donation")
            .populate("recipient", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests,
        });

    } catch (error) {
        next(error);
    }
};


// Get all requests submitted by the logged-in recipient
const getMyRequests = async (req, res, next) => {
    try {
        const requests = await DonationRequest.find({
            recipient: req.user.id,
        })
            .populate("donation")
            .populate("donor", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests,
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createRequest,
    approveRequest,
    rejectRequest,
    getReceivedRequests,
    getMyRequests,
};
