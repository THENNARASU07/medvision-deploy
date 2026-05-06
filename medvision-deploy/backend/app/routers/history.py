"""
MedVision AI Pro 2.0 — History Router
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.models.schemas import HistoryResponse, HistoryRecord
from app.models.database import get_db, AnalysisRecord

router = APIRouter()


@router.get("", response_model=HistoryResponse)
def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: Optional[str] = None,
    risk_level: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(AnalysisRecord)
    if type:
        query = query.filter(AnalysisRecord.type == type)
    if risk_level:
        query = query.filter(AnalysisRecord.risk_level == risk_level)

    total = query.count()
    records = (
        query.order_by(AnalysisRecord.timestamp.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return HistoryResponse(
        records=[
            HistoryRecord(
                id=r.id,
                timestamp=r.timestamp,
                type=r.type,
                modality=r.modality,
                risk_level=r.risk_level,
                compliance_score=r.compliance,
                summary=r.summary,
            )
            for r in records
        ],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.delete("/{record_id}")
def delete_record(record_id: str, db: Session = Depends(get_db)):
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if record:
        db.delete(record)
        db.commit()
    return {"deleted": record_id}
