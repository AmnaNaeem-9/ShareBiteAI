
"""
ShareBite AI
Smart Donation Matching Model Training

Loads the synthetic dataset, splits it into training,
validation and testing sets, trains a Random Forest model,
evaluates its performance and saves the trained model.
"""

import joblib
import pandas as pd

from pathlib import Path

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score,
)


# --------------------------------------------------
# 1. File paths and configuration
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_PATH = BASE_DIR / "datasets" / "matching_dataset.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

MODEL_PATH = ARTIFACTS_DIR / "matching_model.joblib"

RANDOM_SEED = 42

FEATURES = [
    "category_match",
    "preferred_type_match",
    "dietary_compatible",
    "storage_compatible",
    "quantity_coverage",
    "deadline_hours",
    "same_city",
]

TARGET = "match"


# --------------------------------------------------
# 2. Load dataset
# --------------------------------------------------

def load_dataset():

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    dataframe = pd.read_csv(DATASET_PATH)

    if dataframe.empty:
        raise ValueError("The dataset is empty.")

    if dataframe[FEATURES + [TARGET]].isnull().any().any():
        raise ValueError("Dataset contains missing values.")

    X = dataframe[FEATURES]
    y = dataframe[TARGET]

    print("\nDataset loaded successfully.")
    print(f"Total records: {len(dataframe)}")

    print("\nClass distribution:")
    print(y.value_counts())

    return X, y


# --------------------------------------------------
# 3. Split dataset
# --------------------------------------------------

def split_dataset(X, y):

    # First split: 70% training, 30% remaining
    X_train, X_remaining, y_train, y_remaining = (
        train_test_split(
            X,
            y,
            test_size=0.30,
            random_state=RANDOM_SEED,
            stratify=y,
        )
    )

    # Second split: 15% validation, 15% testing
    X_validation, X_test, y_validation, y_test = (
        train_test_split(
            X_remaining,
            y_remaining,
            test_size=0.50,
            random_state=RANDOM_SEED,
            stratify=y_remaining,
        )
    )

    print("\nDataset split completed:")
    print(f"Training:   {len(X_train)} records")
    print(f"Validation: {len(X_validation)} records")
    print(f"Testing:    {len(X_test)} records")

    return (
        X_train,
        X_validation,
        X_test,
        y_train,
        y_validation,
        y_test,
    )


# --------------------------------------------------
# 4. Train model
# --------------------------------------------------

def train_model(X_train, y_train):

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=RANDOM_SEED,
        n_jobs=-1,
    )

    print("\nTraining Random Forest model...")

    model.fit(X_train, y_train)

    print("Model training completed.")

    return model


# --------------------------------------------------
# 5. Evaluate model
# --------------------------------------------------

def evaluate_model(model, X, y, dataset_name):

    predictions = model.predict(X)

    print(f"\n{'=' * 45}")
    print(f"{dataset_name} EVALUATION")
    print(f"{'=' * 45}")

    print(
        f"Accuracy:  {accuracy_score(y, predictions):.4f}"
    )

    print(
        f"Precision: {precision_score(y, predictions, zero_division=0):.4f}"
    )

    print(
        f"Recall:    {recall_score(y, predictions, zero_division=0):.4f}"
    )

    print(
        f"F1-score:  {f1_score(y, predictions, zero_division=0):.4f}"
    )

    print("\nClassification Report:")

    print(
        classification_report(
            y,
            predictions,
            target_names=[
                "Unsuitable",
                "Suitable",
            ],
            zero_division=0,
        )
    )

    print("Confusion Matrix:")
    print(confusion_matrix(y, predictions))


# --------------------------------------------------
# 6. Save trained model
# --------------------------------------------------

def save_model(model):

    ARTIFACTS_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    model_artifact = {
        "model": model,
        "features": FEATURES,
        "model_name": "RandomForestClassifier",
        "random_seed": RANDOM_SEED,
    }

    joblib.dump(
        model_artifact,
        MODEL_PATH,
    )

    print("\nTrained model saved successfully!")
    print(f"Model location: {MODEL_PATH}")


# --------------------------------------------------
# 7. Main training workflow
# --------------------------------------------------

def main():

    X, y = load_dataset()

    (
        X_train,
        X_validation,
        X_test,
        y_train,
        y_validation,
        y_test,
    ) = split_dataset(X, y)

    model = train_model(X_train, y_train)

    # Validation is used to inspect model performance
    evaluate_model(
        model,
        X_validation,
        y_validation,
        "VALIDATION",
    )

    # Final evaluation on unseen test data
    evaluate_model(
        model,
        X_test,
        y_test,
        "FINAL TEST",
    )

    save_model(model)


if __name__ == "__main__":
    main()
