"""
MedVision AI Pro 2.0 — Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime


# ─── Request Models ────────────────────────────────────────────────────────────

class TextAnalysisRequest(BaseModel):
    report_text: str = Field(..., min_length=10, max_length=10000)
    modality: Optional[str] = "CT"
    specialty: Optional[str] = "Radiology"
    patient_age: Optional[int] = None
    patient_sex: Optional[str] = None


class ImageAnalysisRequest(BaseModel):
    modality: str = "CT Chest"
    clinical_indication: str
    image_observations: str
    patient_age: Optional[int] = None
    patient_sex: Optional[str] = None


# ─── AI Response Sub-schemas ───────────────────────────────────────────────────

class IssueItem(BaseModel):
    issue: str
    severity: str        # "High Impact" | "Moderate" | "Documentation"
    explanation: str
    auto_fix_text: Optional[str] = ""


class SuggestionItem(BaseModel):
    suggestion: str
    auto_fix_text: Optional[str] = ""


class ComplianceScore(BaseModel):
    overall_score: int
    completeness: int
    impression_consistency: int
    terminology_standardization: int
    explanation: str


class StructuredImpression(BaseModel):
    text: str
    guideline_aligned: bool


class StagingAssistant(BaseModel):
    activated: bool
    suspected_TNM: Optional[str] = ""
    lymph_node_station_standardized: Optional[str] = ""
    staging_explanation: Optional[str] = ""


class RiskEscalation(BaseModel):
    malignancy_risk_percentage: int
    risk_category: str          # "Low" | "Intermediate" | "High"
    escalation_required: bool
    recommended_action: str


class TriageTimer(BaseModel):
    urgency_level: str          # "Immediate" | "Urgent" | "Priority" | "Routine"
    recommended_followup_time: str
    justification: str


class ClinicalJustification(BaseModel):
    reasoning_summary: str
    supporting_findings: List[str]
    guideline_reference_logic: str


class ModelConfidence(BaseModel):
    confidence_percentage: int
    overconfidence_alert: bool
    low_confidence_alert: bool


# ─── Full AI Output ────────────────────────────────────────────────────────────

class Pro20AIOutput(BaseModel):
    critical_issues: List[IssueItem] = []
    rule_violations: List[IssueItem] = []
    improvement_suggestions: List[SuggestionItem] = []
    compliance_score: ComplianceScore
    structured_impression: StructuredImpression
    ai_staging_assistant: StagingAssistant
    risk_escalation_engine: RiskEscalation
    dynamic_triage_timer: TriageTimer
    ai_clinical_justification_block: ClinicalJustification
    model_confidence: ModelConfidence


class TextAnalysisResponse(BaseModel):
    id: str
    timestamp: datetime
    compliance_score: int
    risk_level: str
    ai: Pro20AIOutput
    disclaimer: str = "Simulated prototype output for documentation testing only"


class ImageAnalysisResponse(BaseModel):
    id: str
    timestamp: datetime
    modality: str
    clinical_indication: str
    detected_findings: List[str]
    severity_level: str
    risk_score: int
    suggested_impression: str
    recommendation: str
    model_confidence: int
    ai_staging: Optional[StagingAssistant] = None
    disclaimer: str = "Simulated prototype output for documentation testing only"


# ─── History ───────────────────────────────────────────────────────────────────

class HistoryRecord(BaseModel):
    id: str
    timestamp: datetime
    type: str           # "text" | "image"
    modality: Optional[str] = ""
    risk_level: str
    compliance_score: Optional[int] = None
    summary: str


class HistoryResponse(BaseModel):
    records: List[HistoryRecord]
    total: int
    page: int
    page_size: int
