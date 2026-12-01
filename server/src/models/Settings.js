
const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        role: {
            type: String,
            required: true,
            enum: ["donor", "recipient"],
        },

        // Notification preferences
        notifications: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        // Notification delivery channels
        channels: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        // Donor matching preferences
        matchingRadius: {
            type: Number,
            min: 1,
            max: 20,
            default: 5,
        },

        minimumRating: {
            type: Number,
            min: 3,
            max: 4.5,
            default: 4.0,
        },

        // Recipient matching preferences
        categories: {
            type: [String],
            default: [],
        },

        dietary: {
            type: [String],
            default: [],
        },

        distance: {
            type: Number,
            min: 3,
            max: 20,
            default: 8,
        },

        shelfLife: {
            type: Number,
            enum: [12, 24, 48, 72],
            default: 24,
        },

        // Recipient account preferences
        language: {
            type: String,
            default: "en-US",
        },

        timezone: {
            type: String,
            default: "Asia/Karachi",
        },

        emailRhythm: {
            type: String,
            enum: ["consolidated", "instant", "summary_only"],
            default: "consolidated",
        },
    },
    {
        timestamps: true,
    }
);

const Settings = mongoose.model("Settings", settingsSchema);

module.exports = Settings;
