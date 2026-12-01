
"""
ShareBite AI
Smart Donation Matching API
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

from app.services.matching_service import (
    predict_match,
    rank_matches,
)


router = APIRouter(
    prefix="/api/matching",
    tags=["Smart Donation Matching"],
)


# --------------------------------------------------
# Request schemas
# --------------------------------------------------

class MatchingFeatures(BaseModel):

    category_match: Literal[0, 1]
    preferred_type_match: Literal[0, 1]
    dietary_compatible: Literal[0, 1]
    storage_compatible: Literal[0, 1]

    quantity_coverage: float = Field(
        ge=0,
        le=1.5
    )

    deadline_hours: float = Field(
        ge=0
    )

    same_city: Literal[0, 1]


class Candidate(BaseModel):

    id: str

    features: MatchingFeatures


class MatchingRequest(BaseModel):

    candidates: list[Candidate] = Field(
        min_length=1,
        max_length=500
    )


# --------------------------------------------------
# Single donation-organization prediction
# --------------------------------------------------

@router.post("/predict")
def predict_single_match(candidate: Candidate):

    try:
        result = predict_match(
            candidate.features.model_dump()
        )

        return {
            "success": True,
            "result": {
                "id": candidate.id,
                **result
            }
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# --------------------------------------------------
# Rank multiple candidates
# --------------------------------------------------

@router.post("/rank")
def rank_candidate_matches(request: MatchingRequest):

    try:
        candidates = [
            {
                "id": candidate.id,
                "features": candidate.features.model_dump()
            }
            for candidate in request.candidates
        ]

        results = rank_matches(candidates)

        return {
            "success": True,
            "count": len(results),
            "results": results
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
