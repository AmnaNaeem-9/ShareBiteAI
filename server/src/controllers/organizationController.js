
const Organization = require("../models/Organization");

const allowedFields = [
    "organizationName",
    "organizationType",
    "registrationNumber",
    "organizationEmail",
    "description",
    "phone",
    "website",
    "address",
    "city",
    "province",
    "logo",

    "contactName",
    "contactRole",
    "contactEmail",
    "contactPhone",

    "emergencyName",
    "emergencyPhone",

    "foodCategories",
    "capacity",
    "pickupHours",
    "pickupDays",
    "storage",
    "pickupMethod",

    "requiredFoodCategories",
    "preferredFoodTypes",
    "requiredQuantity",
    "dietaryRequirements",
    "specialNotes",
];

// GET MY ORGANIZATION
const getMyOrganization = async (req, res, next) => {
    try {
        const organization = await Organization.findOne({
            owner: req.user.id,
        });

        return res.status(200).json({
            success: true,
            message: organization
                ? "Organization profile fetched successfully."
                : "Organization profile not created yet.",
            organization,
        });
    } catch (error) {
        next(error);
    }
};

// CREATE ORGANIZATION
const createOrganization = async (req, res, next) => {
    try {
        const existingOrganization = await Organization.findOne({
            owner: req.user.id,
        });

        if (existingOrganization) {
            return res.status(409).json({
                success: false,
                message: "Organization profile already exists. Please update it instead.",
            });
        }

        if (
            typeof req.body.organizationName !== "string" ||
            !req.body.organizationName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Organization name is required.",
            });
        }

        const organizationData = {
            owner: req.user.id,
        };

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                organizationData[field] = req.body[field];
            }
        });

        const organization = await Organization.create(
            organizationData
        );

        return res.status(201).json({
            success: true,
            message: "Organization profile created successfully.",
            organization,
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE ORGANIZATION
const updateOrganization = async (req, res, next) => {
    try {
        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid profile fields were provided.",
            });
        }

        if (
            updates.organizationName !== undefined &&
            (
                typeof updates.organizationName !== "string" ||
                !updates.organizationName.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Organization name cannot be empty.",
            });
        }

        const organization = await Organization.findOneAndUpdate(
            { owner: req.user.id },
            { $set: updates },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization profile not found. Please create it first.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Organization profile updated successfully.",
            organization,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE ORGANIZATION
const deleteOrganization = async (req, res, next) => {
    try {
        const organization = await Organization.findOneAndDelete({
            owner: req.user.id,
        });

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization profile not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Organization profile deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyOrganization,
    createOrganization,
    updateOrganization,
    deleteOrganization,
};
