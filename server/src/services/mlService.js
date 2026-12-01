
const { ML_SERVICE_URL } = require("../config/env");

const BATCH_SIZE = 500;

// Send one batch of candidates to FastAPI.
const sendBatch = async (candidates) => {
    const response = await fetch(
        `${ML_SERVICE_URL}/api/matching/rank`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ candidates }),
            signal: AbortSignal.timeout(15000),
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
            errorData.detail ||
            `ML service returned status ${response.status}`
        );
    }

    const data = await response.json();

    if (!data.success || !Array.isArray(data.results)) {
        throw new Error("Invalid response received from ML service.");
    }

    return data.results;
};

// Rank candidates in batches of up to 500.
const rankMatches = async (candidates) => {
    if (!Array.isArray(candidates) || candidates.length === 0) {
        return [];
    }

    try {
        const allResults = [];

        for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
            const batch = candidates.slice(i, i + BATCH_SIZE);

            const batchResults = await sendBatch(batch);

            allResults.push(...batchResults);
        }

        // Combine and globally rank all batch results.
        return allResults.sort(
            (a, b) => b.match_score - a.match_score
        );
    } catch (error) {
        console.error("ML Service Error:", error.message);

        throw new Error(
            `Smart matching is temporarily unavailable: ${error.message}`
        );
    }
};

module.exports = {
    rankMatches,
};
