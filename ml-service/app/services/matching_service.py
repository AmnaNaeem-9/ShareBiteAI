
"""
ShareBite AI
Smart Donation Matching Service

Loads the trained Random Forest model and predicts
compatibility between food donations and organizations.
"""

import joblib
import pandas as pd

from pathlib import Path


# --------------------------------------------------
# Model configuration
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "artifacts" / "matching_model.joblib"


# --------------------------------------------------
# Load trained model
# --------------------------------------------------

def load_model():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Matching model not found: {MODEL_PATH}"
        )

    artifact = joblib.load(MODEL_PATH)

    return artifact


model_artifact = load_model()

matching_model = model_artifact["model"]
FEATURES = model_artifact["features"]


# --------------------------------------------------
# Validate matching features
# --------------------------------------------------

def validate_features(features):

    missing_features = [
        feature
        for feature in FEATURES
        if feature not in features
    ]

    if missing_features:
        raise ValueError(
            f"Missing matching features: {missing_features}"
        )

    for feature in FEATURES:
        value = features[feature]

        if not isinstance(value, (int, float)):
            raise ValueError(
                f"Feature '{feature}' must be numeric."
            )

    if not 0 <= features["quantity_coverage"] <= 1.5:
        raise ValueError(
            "quantity_coverage must be between 0 and 1.5."
        )

    if features["deadline_hours"] < 0:
        raise ValueError(
            "deadline_hours cannot be negative."
        )

    for feature in [
        "category_match",
        "preferred_type_match",
        "dietary_compatible",
        "storage_compatible",
        "same_city",
    ]:
        if features[feature] not in (0, 1):
            raise ValueError(
                f"{feature} must be either 0 or 1."
            )


# --------------------------------------------------
# Predict a single match
# --------------------------------------------------

def predict_match(features):

    validate_features(features)

    # Essential eligibility checks
    # The ML score cannot override these restrictions.
    if features["dietary_compatible"] != 1:
        return {
            "match": 0,
            "match_score": 0.0,
            "status": "ineligible",
            "reason": "Dietary requirements are incompatible."
        }

    if features["storage_compatible"] != 1:
        return {
            "match": 0,
            "match_score": 0.0,
            "status": "ineligible",
            "reason": "Storage requirements are incompatible."
        }

    if not (
        features["category_match"]
        or features["preferred_type_match"]
    ):
        return {
            "match": 0,
            "match_score": 0.0,
            "status": "ineligible",
            "reason": "Food category does not meet organization needs."
        }

    if features["deadline_hours"] < 1:
        return {
            "match": 0,
            "match_score": 0.0,
            "status": "ineligible",
            "reason": "Insufficient collection time remains."
        }

    # Prepare model input
    input_data = pd.DataFrame(
        [[features[feature] for feature in FEATURES]],
        columns=FEATURES
    )

    # Predict class and probability
    prediction = int(matching_model.predict(input_data)[0])

    probabilities = matching_model.predict_proba(
        input_data
    )[0]

    suitable_index = list(
        matching_model.classes_
    ).index(1)

    match_probability = float(
        probabilities[suitable_index]
    )

    return {
        "match": prediction,
        "match_score": round(
            match_probability * 100,
            2
        ),
        "status": (
            "suitable"
            if prediction == 1
            else "low_compatibility"
        ),
        "reason": (
            "The donation is compatible with organization needs."
            if prediction == 1
            else "The donation has insufficient overall compatibility."
        )
    }


# --------------------------------------------------
# Rank multiple organization matches
# --------------------------------------------------

def rank_matches(candidates):

    results = []

    for candidate in candidates:

        candidate_id = candidate.get("id")

        features = candidate.get("features", {})

        prediction = predict_match(features)

        results.append({
            "id": candidate_id,
            **prediction
        })

    # Highest compatibility first
    results.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )

    return results
