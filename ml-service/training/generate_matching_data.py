
"""
ShareBite AI
Synthetic Dataset Generator for Smart Donation Matching

Generates realistic donation-organization matching examples
for training and evaluating the initial ML model.
"""

import random
import pandas as pd
from pathlib import Path


# --------------------------------------------------
# Configuration
# --------------------------------------------------

TOTAL_RECORDS = 5000
RANDOM_SEED = 42

random.seed(RANDOM_SEED)

# Save the dataset inside ml-service/datasets
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "datasets" / "matching_dataset.csv"


# --------------------------------------------------
# Synthetic matching data generation
# --------------------------------------------------

def generate_matching_example():

    # Compatibility features
    category_match = random.choice([0, 1])
    preferred_type_match = random.choice([0, 1])
    dietary_compatible = random.choice([0, 1])
    storage_compatible = random.choice([0, 1])
    same_city = random.choice([0, 1])

    # Quantity coverage:
    # 1.0 means the donation meets the full requirement.
    # Below 1.0 means it only partially meets the requirement.
    quantity_coverage = round(
        random.uniform(0.1, 1.5), 2
    )

    # Remaining collection time
    deadline_hours = round(
        random.uniform(0.5, 72), 2
    )

    # --------------------------------------------------
    # Generate a transparent synthetic label
    # --------------------------------------------------

    # Essential eligibility restrictions
    if not dietary_compatible:
        match = 0

    elif not storage_compatible:
        match = 0

    elif not (category_match or preferred_type_match):
        match = 0

    elif deadline_hours < 1:
        match = 0

    else:

        # Weighted compatibility score
        score = (
            category_match * 0.30
            + preferred_type_match * 0.15
            + dietary_compatible * 0.20
            + storage_compatible * 0.15
            + min(quantity_coverage, 1.0) * 0.10
            + (1 if deadline_hours >= 12 else 0.5) * 0.05
            + same_city * 0.05
        )

        match = 1 if score >= 0.70 else 0

    return {
        "category_match": category_match,
        "preferred_type_match": preferred_type_match,
        "dietary_compatible": dietary_compatible,
        "storage_compatible": storage_compatible,
        "quantity_coverage": quantity_coverage,
        "deadline_hours": deadline_hours,
        "same_city": same_city,
        "match": match
    }


# --------------------------------------------------
# Generate complete dataset
# --------------------------------------------------

def generate_dataset():

    print("Generating ShareBite AI matching dataset...")

    records = [
        generate_matching_example()
        for _ in range(TOTAL_RECORDS)
    ]

    dataframe = pd.DataFrame(records)

    # Save as CSV
    DATASET_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    dataframe.to_csv(
        DATASET_PATH,
        index=False
    )

    # Display dataset information
    print("\nDataset generated successfully!")
    print(f"Total records: {len(dataframe)}")
    print(f"Saved at: {DATASET_PATH}")

    print("\nClass distribution:")
    print(dataframe["match"].value_counts())

    print("\nDataset preview:")
    print(dataframe.head(10))

    print("\nMissing values:")
    print(dataframe.isnull().sum())


# --------------------------------------------------
# Run generator
# --------------------------------------------------

if __name__ == "__main__":
    generate_dataset()
