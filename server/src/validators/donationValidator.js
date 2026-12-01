
const { z } = require("zod");

const allergenOptions = [
    "Vegetarian",
    "Vegan",
    "Contains Wheat / Gluten",
    "Dairy-Free",
    "Nut-Free Kitchen",
    "Halal",
    "Kosher",
    "Contains Dairy & Eggs",
];

const donationFields = {
    foodName: z.string().trim().min(2, "Food name is required."),

    category: z.enum([
        "Prepared",
        "Bakery",
        "Fruits",
        "Vegetables",
        "Dairy",
        "Packaged",
        "Other",
    ]),

    description: z.string().trim().min(1, "Food description is required."),

    quantity: z.coerce.number().positive("Quantity must be greater than zero."),

    measurement: z.enum([
        "Kg",
        "Portions",
        "Meals",
        "Boxes",
    ]),

    preparationTime: z.coerce.date(),

    collectionDeadline: z.coerce.date(),

    temperature: z.enum([
        "room",
        "chilled",
        "frozen",
    ]),

    allergens: z.preprocess(
        (value) => {
            if (typeof value === "string") {
                return [value];
            }

            return value;
        },
        z.array(z.enum(allergenOptions)).optional()
    ),

    pickupAddress: z.string().trim().min(5, "Pickup address is required."),

    accessInstructions: z.string().optional(),

    declaration: z.preprocess(
        (value) => {
            if (value === "true") return true;
            if (value === "false") return false;

            return value;
        },
        z.boolean().refine(
            (value) => value === true,
            "Food safety declaration must be accepted."
        )
    ),
};

const donationSchema = z
    .object(donationFields)
    .refine(
        (data) => data.collectionDeadline > data.preparationTime,
        {
            message: "Collection deadline must be later than preparation time.",
            path: ["collectionDeadline"],
        }
    );

const updateDonationSchema = z
    .object(donationFields)
    .partial()
    .refine(
        (data) => {
            if (data.preparationTime && data.collectionDeadline) {
                return data.collectionDeadline > data.preparationTime;
            }

            return true;
        },
        {
            message: "Collection deadline must be later than preparation time.",
            path: ["collectionDeadline"],
        }
    );

module.exports = {
    donationSchema,
    updateDonationSchema,
};
