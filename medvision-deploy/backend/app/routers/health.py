"""
MedVision AI Pro 2.0 — Health Check Router
"""
from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "MedVision AI Pro 2.0",
        "version": "2.0.0",
    }
