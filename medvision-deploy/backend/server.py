"""
MedVision AI Pro 2.0 — Server Runner
Run: python server.py   OR   uvicorn app.main:app --reload
"""
import uvicorn
from app.models.database import init_db

if __name__ == "__main__":
    init_db()
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
