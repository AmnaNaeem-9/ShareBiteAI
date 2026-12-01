
const mongoose = require("mongoose");

const donationRequestSchema = new mongoose.Schema(
    {
        donation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Donation",
            required: true,
        },

        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        message: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500,
        },

        requestedQuantity: {
            type: Number,
            required: true,
            min: 1,
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "cancelled"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate requests from the same recipient
// while an earlier request is pending or approved.
donationRequestSchema.index(
    { donation: 1, recipient: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ["pending", "approved"] },
        },
    }
);

module.exports = mongoose.model("DonationRequest", donationRequestSchema);
