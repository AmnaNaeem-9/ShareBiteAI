
"""
ShareBite AI
FastAPI Application Entry Point
"""

from fastapi import FastAPI

from app.routes.matching import router as matching_router


app = FastAPI(
    title="ShareBite AI ML Service",
    description="AI-powered food donation matching service",
    version="1.0.0",
)


# Register API routes
app.include_router(matching_router)


# Health check
@app.get("/health")
def health_check():

    return {
        "success": True,
        "message": "ShareBite AI ML Service is running."
    }
