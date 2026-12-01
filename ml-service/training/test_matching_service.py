
"""
ShareBite AI
Matching Service Test
"""

from app.services.matching_service import (
    predict_match,
    rank_matches,
)


# Suitable donation example
suitable_example = {
    "category_match": 1,
    "preferred_type_match": 1,
    "dietary_compatible": 1,
    "storage_compatible": 1,
    "quantity_coverage": 1.0,
    "deadline_hours": 24,
    "same_city": 1,
}


# Unsuitable donation example
unsuitable_example = {
    "category_match": 0,
    "preferred_type_match": 0,
    "dietary_compatible": 0,
    "storage_compatible": 1,
    "quantity_coverage": 0.3,
    "deadline_hours": 3,
    "same_city": 0,
}


print("\nTesting individual predictions...")

print("\nSuitable example:")
print(predict_match(suitable_example))

print("\nUnsuitable example:")
print(predict_match(unsuitable_example))


print("\nTesting recommendation ranking...")

candidates = [
    {
        "id": "ORG001",
        "features": suitable_example,
    },
    {
        "id": "ORG002",
        "features": unsuitable_example,
    },
]

ranked_results = rank_matches(candidates)

for result in ranked_results:
    print(result)
