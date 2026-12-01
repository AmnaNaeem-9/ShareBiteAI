
const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const cloudinary = require("../config/cloudinary");

// Upload an image buffer to Cloudinary
const uploadImage = async (file) => {
    try {
        const base64Image = file.buffer.toString("base64");
        const imageData = `data:${file.mimetype};base64,${base64Image}`;

        const result = await cloudinary.uploader.upload(imageData, {
            folder: "sharebite-ai/donations",
            resource_type: "image",
        });

        return result.secure_url;
    } catch (error) {
        console.error("CLOUDINARY UPLOAD ERROR:", error.message);
        throw error;
    }
};

// 1. Create a new food donation (Donor)
const createDonation = async (req, res, next) => {
    try {
        let imageUrl = "";

        if (req.file) {
            imageUrl = await uploadImage(req.file);
        }

        const donation = await Donation.create({
            ...req.body,
            image: imageUrl,
            donor: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: "Food donation created successfully.",
            donation,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Get all available donations (Recipient)
const getAvailableDonations = async (req, res, next) => {
    try {
        const donations = await Donation.find({
            status: "available",
            collectionDeadline: { $gt: new Date() },
        })
            .populate("donor", "fullName email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: donations.length,
            donations,
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get donations created by logged-in donor
const getMyDonations = async (req, res, next) => {
    try {
        const donations = await Donation.find({
            donor: req.user.id,
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: donations.length,
            donations,
        });
    } catch (error) {
        next(error);
    }
};

// 4. Get a single donation
const getDonationById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID.",
            });
        }

        const donation = await Donation.findById(req.params.id)
            .populate("donor", "fullName email");

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found.",
            });
        }

        const isOwner =
            donation.donor._id.toString() === req.user.id.toString();

        const isRecipient = req.user.role === "recipient";

        if (!isOwner && !(isRecipient && donation.status === "available")) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this donation.",
            });
        }

        res.status(200).json({
            success: true,
            donation,
        });
    } catch (error) {
        next(error);
    }
};

// 5. Update a donation (Donor owner only)
const updateDonation = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID.",
            });
        }

        const donation = await Donation.findOne({
            _id: req.params.id,
            donor: req.user.id,
        });

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found or you are not its owner.",
            });
        }

        if (donation.status !== "available") {
            return res.status(400).json({
                success: false,
                message: "Only available donations can be updated.",
            });
        }

        const allowedFields = [
            "foodName",
            "category",
            "description",
            "quantity",
            "measurement",
            "preparationTime",
            "collectionDeadline",
            "temperature",
            "allergens",
            "pickupAddress",
            "accessInstructions",
            "declaration",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                donation.set(field, req.body[field]);
            }
        });

        // Upload a new image only if the donor selected one.
        if (req.file) {
            donation.image = await uploadImage(req.file);
        }

        // Validate the complete updated donation, including unchanged dates.
        if (
            !donation.preparationTime ||
            !donation.collectionDeadline ||
            new Date(donation.collectionDeadline) <=
                new Date(donation.preparationTime)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Collection deadline must be later than preparation time.",
            });
        }

        await donation.save();

        res.status(200).json({
            success: true,
            message: "Donation updated successfully.",
            donation,
        });
    } catch (error) {
        next(error);
    }
};

// 6. Cancel a donation (Donor owner only)
const cancelDonation = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID.",
            });
        }

        const donation = await Donation.findOne({
            _id: req.params.id,
            donor: req.user.id,
        });

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found or you are not its owner.",
            });
        }

        if (donation.status !== "available") {
            return res.status(400).json({
                success: false,
                message: "Only available donations can be cancelled.",
            });
        }

        donation.status = "cancelled";
        await donation.save();

        res.status(200).json({
            success: true,
            message: "Donation cancelled successfully.",
            donation,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    getDonationById,
    updateDonation,
    cancelDonation,
};
