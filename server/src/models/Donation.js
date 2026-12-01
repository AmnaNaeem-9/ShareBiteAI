
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        // Donor who created this donation
        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Food details
        foodName: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Prepared",
                "Bakery",
                "Fruits",
                "Vegetables",
                "Dairy",
                "Packaged",
                "Other",
            ],
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },

        // Quantity details
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        measurement: {
            type: String,
            required: true,
            enum: ["Kg", "Portions", "Meals", "Boxes"],
        },

        // Image URL returned after image upload
        image: {
            type: String,
            default: "",
        },

        // Preparation and collection details
        preparationTime: {
            type: Date,
            required: true,
        },

        collectionDeadline: {
            type: Date,
            required: true,
            validate: {
                validator: function (value) {
                    return value > this.preparationTime;
                },
                message: "Collection deadline must be later than preparation time.",
            },
        },

        temperature: {
            type: String,
            required: true,
            enum: ["room", "chilled", "frozen"],
        },

        // Dietary and allergen information
        allergens: {
            type: [String],
            default: [],
            enum: [
                "Vegetarian",
                "Vegan",
                "Contains Wheat / Gluten",
                "Dairy-Free",
                "Nut-Free Kitchen",
                "Halal",
                "Kosher",
                "Contains Dairy & Eggs",
            ],
        },

        // Pickup information
        pickupAddress: {
            type: String,
            required: true,
            trim: true,
        },

        accessInstructions: {
            type: String,
            trim: true,
            default: "",
        },

        // Food safety declaration
        declaration: {
            type: Boolean,
            required: true,
            default: false,
            validate: {
                validator: function (value) {
                    return value === true;
                },
                message: "Food safety declaration must be accepted.",
            },
        },

        // Donation lifecycle
        status: {
            type: String,
            enum: [
                "available",
                "reserved",
                "completed",
                "cancelled",
                "expired",
            ],
            default: "available",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Donation", donationSchema);
