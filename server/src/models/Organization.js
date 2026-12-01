
const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        // General organization information
        organizationName: {
            type: String,
            required: [true, "Organization name is required"],
            trim: true,
            maxlength: 120,
        },

        organizationType: {
            type: String,
            trim: true,
            default: "other",
            maxlength: 100,
        },

        registrationNumber: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        organizationEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
            maxlength: 254,
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000,
        },

        phone: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20,
        },

        website: {
            type: String,
            trim: true,
            default: "",
            maxlength: 200,
        },

        address: {
            type: String,
            trim: true,
            default: "",
            maxlength: 250,
        },

        city: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        province: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        logo: {
            type: String,
            default: "",
        },

        // Primary contact person
        contactName: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        contactRole: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        contactEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
            maxlength: 254,
        },

        contactPhone: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20,
        },

        // Emergency contact
        emergencyName: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        emergencyPhone: {
            type: String,
            trim: true,
            default: "",
            maxlength: 20,
        },

        // Donor donation preferences
        foodCategories: {
            type: [String],
            default: [],
        },

        capacity: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        pickupHours: {
            type: String,
            trim: true,
            default: "",
            maxlength: 100,
        },

        pickupDays: {
            type: String,
            trim: true,
            default: "",
            maxlength: 150,
        },

        storage: {
            type: String,
            trim: true,
            default: "",
            maxlength: 200,
        },

        pickupMethod: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300,
        },

        // Recipient organization needs
        requiredFoodCategories: {
            type: [String],
            default: [],
        },

        preferredFoodTypes: {
            type: [String],
            default: [],
        },

        requiredQuantity: {
            type: Number,
            min: 0,
            default: 0,
        },

        dietaryRequirements: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },

        specialNotes: {
            type: String,
            trim: true,
            default: "",
            maxlength: 1000,
        },
    },
    {
        timestamps: true,
    }
);

const Organization = mongoose.model(
    "Organization",
    organizationSchema
);

module.exports = Organization;
