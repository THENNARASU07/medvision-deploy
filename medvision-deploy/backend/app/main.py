"""
MedVision AI Pro 2.0 — Clinical Documentation Intelligence System
FastAPI Backend Entry Point
DISCLAIMER: Prototype/demo only. Not for clinical use.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from app.routers import analysis, image, history, health

app = FastAPI(
    title="MedVision AI Pro 2.0",
    description="Clinical Documentation Intelligence System — Prototype Demo Only",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router,    prefix="/api",          tags=["Health"])
app.include_router(analysis.router,  prefix="/api/analysis", tags=["Text Analysis"])
app.include_router(image.router,     prefix="/api/image",    tags=["Image Analysis"])
app.include_router(history.router,   prefix="/api/history",  tags=["History"])


@app.get("/")
def root():
    return {
        "service": "MedVision AI Pro 2.0",
        "status": "online",
        "disclaimer": "Prototype demo only — not for clinical use",
    }
