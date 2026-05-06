"""
MedVision AI Pro 2.0 — Text Analysis Router
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import uuid
import json

from app.models.schemas import TextAnalysisRequest, TextAnalysisResponse
from app.models.database import get_db, AnalysisRecord
from app.services.ai_service import analyze_text
from app.ml.scoring import run_rule_engine, blend_scores, derive_risk_level

router = APIRouter()


@router.post("/text", response_model=TextAnalysisResponse)
async def analyze_text_report(
    req: TextAnalysisRequest,
    db: Session = Depends(get_db),
):
    try:
        # 1. Rule engine
        rule_result = run_rule_engine(req.report_text)

        # 2. AI analysis
        ai_output = await analyze_text(req.report_text, req.modality, req.specialty)

        # 3. Blend scores
        ai_score = ai_output.get("compliance_score", {}).get("overall_score")
        final_score = blend_scores(rule_result["base_score"], ai_score)
        risk_level = derive_risk_level(ai_output)

        # 4. Persist to DB
        record_id = str(uuid.uuid4())
        impression = ai_output.get("structured_impression", {}).get("text", "")[:200]
        db_record = AnalysisRecord(
            id=record_id,
            timestamp=datetime.utcnow(),
            type="text",
            modality=req.modality,
            risk_level=risk_level,
            compliance=final_score,
            summary=impression,
            full_result=ai_output,
        )
        db.add(db_record)
        db.commit()

        return TextAnalysisResponse(
            id=record_id,
            timestamp=datetime.utcnow(),
            compliance_score=final_score,
            risk_level=risk_level,
            ai=ai_output,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
