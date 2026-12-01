
const Settings = require("../models/Settings");

// Default settings for Donors
const donorDefaults = {
    notifications: {
        newRequests: true,
        requestUpdates: true,
        pickupReminders: true,
        email: true,
        inApp: true,
        sms: false,
        weeklySummary: false,
    },
    matchingRadius: 5,
    minimumRating: 4.0,
};

// Default settings for Recipients
const recipientDefaults = {
    notifications: {
        newFood: true,
        requestUpdates: true,
        accepted: true,
        pickupReminders: true,
        recommendations: true,
        weeklySummary: false,
    },
    channels: {
        email: true,
        inApp: true,
        sms: false,
    },
    categories: [
        "Vegetables",
        "Fruits",
        "Bakery",
        "Grains",
        "Prepared Meals",
    ],
    dietary: ["Vegetarian", "Halal", "No Restrictions"],
    distance: 8,
    shelfLife: 24,
    language: "en-US",
    timezone: "Asia/Karachi",
    emailRhythm: "consolidated",
};

// Get default settings according to role
const getDefaults = (role) => {
    return role === "donor" ? donorDefaults : recipientDefaults;
};

// Get logged-in user's settings

const getSettings = async (req, res, next) => {
    try {
        const savedSettings = await Settings.findOne({
            user: req.user.id,
        }).lean();

        const defaults = getDefaults(req.user.role);

        const settings = {
            ...defaults,
            ...(savedSettings || {}),

            // Preserve all default notification options
            notifications: {
                ...defaults.notifications,
                ...(savedSettings?.notifications || {}),
            },

            // Preserve all default notification channels
            ...(req.user.role === "recipient" && {
                channels: {
                    ...defaults.channels,
                    ...(savedSettings?.channels || {}),
                },
            }),
        };

        res.status(200).json({
            success: true,
            message: "Settings fetched successfully.",
            settings,
        });
    } catch (error) {
        next(error);
    }
};


// Update logged-in user's settings
const updateSettings = async (req, res, next) => {
    try {
        const role = req.user.role;
        const body = req.body;

        const allowedSettings =
            role === "donor"
                ? [
                    "notifications",
                    "matchingRadius",
                    "minimumRating",
                ]
                : [
                    "notifications",
                    "channels",
                    "categories",
                    "dietary",
                    "distance",
                    "shelfLife",
                    "language",
                    "timezone",
                    "emailRhythm",
                ];

        const updateData = {};

        // Reject fields that do not belong to the user's role
        const invalidFields = Object.keys(body).filter(
            (key) => !allowedSettings.includes(key)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid settings fields for your account.",
                fields: invalidFields,
            });
        }

        // Validate notification preferences
        if (body.notifications !== undefined) {
            if (
                !body.notifications ||
                typeof body.notifications !== "object" ||
                Array.isArray(body.notifications)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification preferences.",
                });
            }

            const allowedNotifications =
                role === "donor"
                    ? [
                        "newRequests",
                        "requestUpdates",
                        "pickupReminders",
                        "email",
                        "inApp",
                        "sms",
                        "weeklySummary",
                    ]
                    : [
                        "newFood",
                        "requestUpdates",
                        "accepted",
                        "pickupReminders",
                        "recommendations",
                        "weeklySummary",
                    ];

            const invalidNotifications = Object.keys(
                body.notifications
            ).filter(
                (key) => !allowedNotifications.includes(key)
            );

            if (
                invalidNotifications.length > 0 ||
                Object.values(body.notifications).some(
                    (value) => typeof value !== "boolean"
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification preferences.",
                });
            }

            updateData.notifications = body.notifications;
        }

        // Validate recipient notification channels
        if (body.channels !== undefined) {
            if (
                role !== "recipient" ||
                !body.channels ||
                typeof body.channels !== "object" ||
                Array.isArray(body.channels)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification channels.",
                });
            }

            const allowedChannels = ["email", "inApp", "sms"];

            if (
                Object.keys(body.channels).some(
                    (key) => !allowedChannels.includes(key)
                ) ||
                Object.values(body.channels).some(
                    (value) => typeof value !== "boolean"
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification channels.",
                });
            }

            updateData.channels = body.channels;
        }

        // Validate donor matching preferences
        if (role === "donor") {
            if (body.matchingRadius !== undefined) {
                const radius = Number(body.matchingRadius);

                if (
                    !Number.isFinite(radius) ||
                    radius < 1 ||
                    radius > 15
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Matching distance must be between 1 and 15 miles.",
                    });
                }

                updateData.matchingRadius = radius;
            }

            if (body.minimumRating !== undefined) {
                const rating = Number(body.minimumRating);

                if (![3, 3.5, 4, 4.5].includes(rating)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum recipient rating.",
                    });
                }

                updateData.minimumRating = rating;
            }
        }

        // Validate recipient matching preferences
        if (role === "recipient") {
            if (body.categories !== undefined) {
                if (
                    !Array.isArray(body.categories) ||
                    body.categories.some(
                        (item) => typeof item !== "string"
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid food categories.",
                    });
                }

                updateData.categories = body.categories;
            }

            if (body.dietary !== undefined) {
                if (
                    !Array.isArray(body.dietary) ||
                    body.dietary.some(
                        (item) => typeof item !== "string"
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid dietary preferences.",
                    });
                }

                updateData.dietary = body.dietary;
            }

            if (body.distance !== undefined) {
                const distance = Number(body.distance);

                if (
                    !Number.isFinite(distance) ||
                    distance < 3 ||
                    distance > 20
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Matching distance must be between 3 and 20 miles.",
                    });
                }

                updateData.distance = distance;
            }

            if (body.shelfLife !== undefined) {
                const shelfLife = Number(body.shelfLife);

                if (![12, 24, 48, 72].includes(shelfLife)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum shelf life.",
                    });
                }

                updateData.shelfLife = shelfLife;
            }

            if (body.language !== undefined) {
                if (
                    typeof body.language !== "string" ||
                    body.language.trim() === ""
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid language preference.",
                    });
                }

                updateData.language = body.language;
            }

            if (body.timezone !== undefined) {
                if (
                    typeof body.timezone !== "string" ||
                    body.timezone.trim() === ""
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid timezone preference.",
                    });
                }

                updateData.timezone = body.timezone;
            }

            if (body.emailRhythm !== undefined) {
                if (
                    !["consolidated", "instant", "summary_only"].includes(
                        body.emailRhythm
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid email delivery frequency.",
                    });
                }

                updateData.emailRhythm = body.emailRhythm;
            }
        }

        // Save settings for the logged-in user only
        const settings = await Settings.findOneAndUpdate(
            { user: req.user.id },
            {
                $set: {
                    ...updateData,
                    role,
                },
                $setOnInsert: {
                    user: req.user.id,
                },
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true,
            }
        );

        res.status(200).json({
            success: true,
            message: "Settings updated successfully.",
            settings,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSettings,
    updateSettings,
};
