"""
MedVision AI Pro 2.0 — AI Service
Supports OpenAI (gpt-4o) and Anthropic (claude-sonnet-4) as backends.
DISCLAIMER: Prototype/demo only. Not for clinical use.
"""
import json
import os
from typing import Optional
from app.config import get_settings

settings = get_settings()

# ─── System Prompt ─────────────────────────────────────────────────────────────

PRO20_SYSTEM_PROMPT = """You are MedVision AI Pro 2.0, a clinical documentation intelligence engine.

DISCLAIMER: This is a PROTOTYPE SIMULATOR for documentation testing only. Do NOT provide real clinical diagnoses.

You MUST return ONLY valid JSON with exactly these 10 top-level keys. Complete ALL blocks before ending.

RESPONSIBILITIES:
1. Identify critical documentation gaps and errors (critical_issues)
2. Flag rule/guideline violations with severity (rule_violations)  
3. Suggest documentation improvements (improvement_suggestions)
4. Score compliance across 4 dimensions (compliance_score)
5. Generate a structured, guideline-aligned impression (structured_impression)
6. Perform TNM staging when oncologic findings present (ai_staging_assistant)
7. Estimate malignancy risk and escalation need (risk_escalation_engine)
8. Assign triage urgency and follow-up timing (dynamic_triage_timer)
9. Provide clinical reasoning justification (ai_clinical_justification_block)
10. Report model confidence with alerts (model_confidence)

SEVERITY TAGS: "High Impact" | "Moderate" | "Documentation"
TRIAGE LEVELS: "Immediate" | "Urgent" | "Priority" | "Routine"
RISK CATEGORIES: "Low" | "Intermediate" | "High"

OUTPUT FORMAT (JSON only, no markdown):
{
  "critical_issues": [{"issue":"","severity":"","explanation":"","auto_fix_text":""}],
  "rule_violations": [{"issue":"","severity":"","explanation":"","auto_fix_text":""}],
  "improvement_suggestions": [{"suggestion":"","auto_fix_text":""}],
  "compliance_score": {"overall_score":0,"completeness":0,"impression_consistency":0,"terminology_standardization":0,"explanation":""},
  "structured_impression": {"text":"","guideline_aligned":true},
  "ai_staging_assistant": {"activated":false,"suspected_TNM":"","lymph_node_station_standardized":"","staging_explanation":""},
  "risk_escalation_engine": {"malignancy_risk_percentage":0,"risk_category":"Low","escalation_required":false,"recommended_action":""},
  "dynamic_triage_timer": {"urgency_level":"Routine","recommended_followup_time":"","justification":""},
  "ai_clinical_justification_block": {"reasoning_summary":"","supporting_findings":[],"guideline_reference_logic":""},
  "model_confidence": {"confidence_percentage":0,"overconfidence_alert":false,"low_confidence_alert":false}
}"""

IMAGE_SYSTEM_PROMPT = """You are MedVision AI Pro 2.0 image analysis simulator.
DISCLAIMER: Prototype/demo only. Not for clinical use.

Given imaging modality, clinical indication, and described observations, return ONLY valid JSON:
{
  "detected_findings": ["finding1", "finding2"],
  "severity_level": "High",
  "risk_score": 75,
  "suggested_impression": "Professional clinical impression text",
  "recommendation": "Next steps recommendation",
  "model_confidence": 78,
  "staging": {
    "activated": true,
    "suspected_TNM": "T2aN1M0",
    "lymph_node_station_standardized": "Station 4R",
    "staging_explanation": "Based on lesion size and nodal involvement"
  }
}
Severity must be "Low", "Moderate", or "High". Risk score 0-100. Confidence 0-100.
Be professional and guideline-aligned. Do not overstate certainty."""


# ─── OpenAI Client ─────────────────────────────────────────────────────────────

async def call_openai(messages: list, system: str, max_tokens: int = 4000) -> dict:
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.openai_api_key)
        response = await client.chat.completions.create(
            model=settings.ai_model,
            max_tokens=max_tokens,
            temperature=0,
            messages=[{"role": "system", "content": system}] + messages,
        )
        raw = response.choices[0].message.content.strip()
        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        return json.loads(raw)
    except Exception as e:
        raise RuntimeError(f"OpenAI call failed: {str(e)}")


# ─── Anthropic Client ──────────────────────────────────────────────────────────

async def call_anthropic(messages: list, system: str, max_tokens: int = 4000) -> dict:
    try:
        import anthropic
        client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
        response = await client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=max_tokens,
            system=system,
            messages=messages,
        )
        raw = response.content[0].text.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        return json.loads(raw)
    except Exception as e:
        raise RuntimeError(f"Anthropic call failed: {str(e)}")


# ─── Unified AI Dispatcher ─────────────────────────────────────────────────────

async def call_ai(messages: list, system: str, max_tokens: int = 4000) -> dict:
    provider = settings.ai_provider.lower()
    if provider == "anthropic":
        return await call_anthropic(messages, system, max_tokens)
    return await call_openai(messages, system, max_tokens)


# ─── Text Analysis ─────────────────────────────────────────────────────────────

async def analyze_text(report_text: str, modality: str = "CT", specialty: str = "Radiology") -> dict:
    user_msg = f"""Analyze this {specialty} {modality} report for documentation quality:

--- REPORT START ---
{report_text}
--- REPORT END ---

Return the complete Pro 2.0 JSON schema. Complete ALL 10 blocks."""

    return await call_ai(
        messages=[{"role": "user", "content": user_msg}],
        system=PRO20_SYSTEM_PROMPT,
        max_tokens=4000,
    )


# ─── Image Analysis (Simulated) ────────────────────────────────────────────────

async def analyze_image_simulation(
    modality: str,
    clinical_indication: str,
    image_observations: str,
    patient_age: Optional[int] = None,
    patient_sex: Optional[str] = None,
) -> dict:
    patient_ctx = ""
    if patient_age:
        patient_ctx += f" Patient: {patient_age}yo"
    if patient_sex:
        patient_ctx += f" {patient_sex}."

    user_msg = f"""Modality: {modality}
Clinical Indication: {clinical_indication}{patient_ctx}
Image Observations: {image_observations}

Generate a simulated radiology analysis. Return only the JSON schema."""

    return await call_ai(
        messages=[{"role": "user", "content": user_msg}],
        system=IMAGE_SYSTEM_PROMPT,
        max_tokens=2000,
    )
