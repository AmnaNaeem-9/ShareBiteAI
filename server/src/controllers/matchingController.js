
const Donation = require("../models/Donation");
const Organization = require("../models/Organization");

const { rankMatches } = require("../services/mlService");

// Normalize text before comparing categories and preferences.
const normalize = (value) =>
    String(value || "").trim().toLowerCase();

// Check whether an organization's preferred food type matches a donation.
const matchesPreferredType = (preferredTypes = [], donation) => {
    const foodName = normalize(donation.foodName);
    const category = normalize(donation.category);

    return preferredTypes.some((type) => {
        const normalizedType = normalize(type);

        return (
            normalizedType === category ||
            normalizedType.includes(foodName) ||
            foodName.includes(normalizedType)
        );
    });
};

// Check whether the donation category matches the organization's needs.
const matchesCategory = (requiredCategories = [], donationCategory) => {
    return requiredCategories.some(
        (category) => normalize(category) === normalize(donationCategory)
    );
};

// Check for explicit conflicts between dietary requirements and donation labels.
// Missing dietary information is treated as unknown, not automatically incompatible.
const checkDietaryCompatibility = (requirements, donationLabels = []) => {
    const required = normalize(requirements);

    if (!required) return 1;

    const labels = donationLabels.map(normalize);

    const containsWheat = labels.some((label) =>
        label.includes("wheat") || label.includes("gluten")
    );

    const containsDairy = labels.some((label) =>
        label.includes("dairy") || label.includes("eggs")
    );

    if (
        (required.includes("gluten-free") ||
            required.includes("gluten free")) &&
        containsWheat
    ) {
        return 0;
    }

    if (
        (required.includes("dairy-free") ||
            required.includes("dairy free") ||
            required.includes("vegan")) &&
        containsDairy
    ) {
        return 0;
    }

    return 1;
};

// Check whether the organization can store the donation safely.
const checkStorageCompatibility = (storage, temperature) => {
    const requiredStorage = normalize(storage);
    const donationTemperature = normalize(temperature);

    if (!requiredStorage) return 1;

    if (
        requiredStorage.includes("frozen") ||
        requiredStorage.includes("freezer")
    ) {
        return donationTemperature === "frozen" ? 1 : 0;
    }

    if (
        requiredStorage.includes("chilled") ||
        requiredStorage.includes("refrigerat") ||
        requiredStorage.includes("fridge")
    ) {
        return donationTemperature === "chilled" ? 1 : 0;
    }

    if (
        requiredStorage.includes("room temperature") ||
        requiredStorage.includes("room")
    ) {
        return donationTemperature === "room" ? 1 : 0;
    }

    // Unknown storage descriptions are not treated as incompatibility.
    return 1;
};

// Calculate the number of hours remaining before collection deadline.
const getDeadlineHours = (deadline) => {
    return Math.max(
        0,
        (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60)
    );
};

// Compare city names when both organizations have city information.
const checkSameCity = (donorOrganization, recipientOrganization) => {
    const donorCity = normalize(donorOrganization?.city);
    const recipientCity = normalize(recipientOrganization?.city);

    if (!donorCity || !recipientCity) return 0;

    return donorCity === recipientCity ? 1 : 0;
};

// Prepare the features expected by the trained ML model.
const createMatchingFeatures = (
    donation,
    recipientOrganization,
    donorOrganization
) => {
    const categoryMatch = matchesCategory(
        recipientOrganization.requiredFoodCategories,
        donation.category
    );

    const preferredTypeMatch = matchesPreferredType(
        recipientOrganization.preferredFoodTypes,
        donation
    );

    return {
        category_match: categoryMatch ? 1 : 0,

        preferred_type_match: preferredTypeMatch ? 1 : 0,

        dietary_compatible: checkDietaryCompatibility(
            recipientOrganization.dietaryRequirements,
            donation.allergens
        ),

        storage_compatible: checkStorageCompatibility(
            recipientOrganization.storage,
            donation.temperature
        ),

        // The Organization schema has no quantity measurement unit.
        // Use a neutral value instead of comparing incompatible units.
        quantity_coverage: 1.0,

        deadline_hours: getDeadlineHours(
            donation.collectionDeadline
        ),

        same_city: checkSameCity(
            donorOrganization,
            recipientOrganization
        ),
    };
};

// ----------------------------------------------------
// DONOR: Find organizations suitable for donations.
// GET /api/matching/donor
// ----------------------------------------------------
const getDonorMatches = async (req, res, next) => {
    try {
        const donations = await Donation.find({
            donor: req.user.id,
            status: "available",
            collectionDeadline: { $gt: new Date() },
        }).lean();

        if (donations.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                results: [],
                message: "You have no available donations to match.",
            });
        }

        const donorOrganization = await Organization.findOne({
            owner: req.user.id,
        }).lean();

        const recipientOrganizations = await Organization.find()
            .populate("owner", "role")
            .lean();

        const eligibleOrganizations = recipientOrganizations.filter(
            (organization) => organization.owner?.role === "recipient"
        );

        if (eligibleOrganizations.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                results: [],
                message: "No recipient organizations are available.",
            });
        }

        const candidates = [];
        const candidateMap = new Map();

        donations.forEach((donation) => {
            eligibleOrganizations.forEach((organization) => {
                const candidateId =
                    `${donation._id.toString()}_${organization._id.toString()}`;

                const features = createMatchingFeatures(
                    donation,
                    organization,
                    donorOrganization
                );

                candidates.push({
                    id: candidateId,
                    features,
                });

                candidateMap.set(candidateId, {
                    donation,
                    organization,
                });
            });
        });

        const rankedResults = await rankMatches(candidates);

        const results = donations.map((donation) => {
            const matches = rankedResults
                .filter((result) =>
                    result.id.startsWith(`${donation._id.toString()}_`)
                )
                .map((result) => ({
                    organization: candidateMap.get(result.id).organization,
                    match: result.match,
                    match_score: result.match_score,
                    status: result.status,
                    reason: result.reason,
                }));

            return {
                donation,
                matches,
            };
        });

        return res.status(200).json({
            success: true,
            count: results.length,
            results,
        });
    } catch (error) {
        next(error);
    }
};

// ----------------------------------------------------
// RECIPIENT: Find donations suitable for organization.
// GET /api/matching/recipient
// ----------------------------------------------------
const getRecipientMatches = async (req, res, next) => {
    try {
        const recipientOrganization = await Organization.findOne({
            owner: req.user.id,
        }).lean();

        if (!recipientOrganization) {
            return res.status(404).json({
                success: false,
                message: "Please create your organization profile first.",
            });
        }

        const donations = await Donation.find({
            status: "available",
            collectionDeadline: { $gt: new Date() },
        }).lean();

        if (donations.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                results: [],
                message: "No available donations found.",
            });
        }

        const donorIds = [
            ...new Set(donations.map((donation) => donation.donor.toString())),
        ];

        const donorOrganizations = await Organization.find({
            owner: { $in: donorIds },
        }).lean();

        const donorOrganizationMap = new Map(
            donorOrganizations.map((organization) => [
                organization.owner.toString(),
                organization,
            ])
        );

        const candidates = [];
        const donationMap = new Map();

        donations.forEach((donation) => {
            const donorOrganization = donorOrganizationMap.get(
                donation.donor.toString()
            );

            const features = createMatchingFeatures(
                donation,
                recipientOrganization,
                donorOrganization
            );

            const candidateId = donation._id.toString();

            candidates.push({
                id: candidateId,
                features,
            });

            donationMap.set(candidateId, donation);
        });

        const rankedResults = await rankMatches(candidates);

        const results = rankedResults.map((result) => ({
            donation: donationMap.get(result.id),
            match: result.match,
            match_score: result.match_score,
            status: result.status,
            reason: result.reason,
        }));

        return res.status(200).json({
            success: true,
            count: results.length,
            results,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDonorMatches,
    getRecipientMatches,
};
