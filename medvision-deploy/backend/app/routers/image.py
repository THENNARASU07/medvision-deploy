"""
MedVision AI Pro 2.0 — Image Analysis Router (Simulated Demo)
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from app.models.schemas import ImageAnalysisRequest, ImageAnalysisResponse
from app.models.database import get_db, AnalysisRecord
from app.services.ai_service import analyze_image_simulation

router = APIRouter()


@router.post("/analyze", response_model=ImageAnalysisResponse)
async def analyze_image(
    req: ImageAnalysisRequest,
    db: Session = Depends(get_db),
):
    try:
        result = await analyze_image_simulation(
            modality=req.modality,
            clinical_indication=req.clinical_indication,
            image_observations=req.image_observations,
            patient_age=req.patient_age,
            patient_sex=req.patient_sex,
        )

        record_id = str(uuid.uuid4())
        risk_level = result.get("severity_level", "Low")

        db.add(AnalysisRecord(
            id=record_id,
            timestamp=datetime.utcnow(),
            type="image",
            modality=req.modality,
            risk_level=risk_level,
            compliance=result.get("risk_score", 0),
            summary=result.get("suggested_impression", "")[:200],
            full_result=result,
        ))
        db.commit()

        return ImageAnalysisResponse(
            id=record_id,
            timestamp=datetime.utcnow(),
            modality=req.modality,
            clinical_indication=req.clinical_indication,
            detected_findings=result.get("detected_findings", []),
            severity_level=result.get("severity_level", "Low"),
            risk_score=result.get("risk_score", 0),
            suggested_impression=result.get("suggested_impression", ""),
            recommendation=result.get("recommendation", ""),
            model_confidence=result.get("model_confidence", 0),
            ai_staging=result.get("staging"),
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/demo", response_model=ImageAnalysisResponse)
async def demo_image_analysis(db: Session = Depends(get_db)):
    """Returns hardcoded demo output for the sample CT chest scenario."""
    record_id = str(uuid.uuid4())
    demo = ImageAnalysisResponse(
        id=record_id,
        timestamp=datetime.utcnow(),
        modality="CT Chest",
        clinical_indication="Persistent cough, weight loss",
        detected_findings=[
            "2.8 cm irregular spiculated lesion, right upper lobe",
            "Mildly enlarged mediastinal lymph nodes (station 4R, ~1.2 cm short axis)",
            "No pleural effusion identified",
            "No osseous metastatic lesions on scout images",
        ],
        severity_level="High",
        risk_score=82,
        suggested_impression=(
            "2.8 cm spiculated right upper lobe pulmonary lesion with ipsilateral mediastinal "
            "lymphadenopathy. Findings are highly suspicious for primary lung malignancy. "
            "Correlation with PET-CT and tissue sampling is strongly recommended. "
            "Differential includes primary lung adenocarcinoma; metastatic disease less likely given clinical context."
        ),
        recommendation=(
            "1. Urgent referral to thoracic oncology multidisciplinary team. "
            "2. PET-CT for metabolic staging. "
            "3. CT-guided or bronchoscopic biopsy for tissue diagnosis. "
            "4. Pulmonary function tests prior to surgical planning. "
            "5. Brain MRI to exclude intracranial metastases."
        ),
        model_confidence=78,
        ai_staging={
            "activated": True,
            "suspected_TNM": "cT2aN1M0 (Stage IIB — provisional)",
            "lymph_node_station_standardized": "Station 4R (right lower paratracheal)",
            "staging_explanation": (
                "T2a: Lesion >2 cm and ≤3 cm, no bronchial involvement identified. "
                "N1: Ipsilateral mediastinal lymph node enlargement. M0: No distant metastasis identified on available imaging."
            ),
        },
    )

    db.add(AnalysisRecord(
        id=record_id,
        timestamp=datetime.utcnow(),
        type="image",
        modality="CT Chest",
        risk_level="High",
        compliance=82,
        summary=demo.suggested_impression[:200],
        full_result=demo.dict(),
    ))
    db.commit()
    return demo
