"""
MedVision AI Pro 2.0 — ML Scoring Engine (Placeholder)
Custom rule-based scoring logic. Replace with actual ML model in production.
"""
import re
from typing import Optional


# ─── Required Section Patterns ────────────────────────────────────────────────

REQUIRED_SECTIONS = {
    "CLINICAL INDICATION": r"(clinical indication|indication|reason for exam)",
    "TECHNIQUE": r"(technique|protocol|contrast)",
    "FINDINGS": r"(findings|observation|appearance)",
    "IMPRESSION": r"(impression|conclusion|assessment)",
}

CRITICAL_PATTERNS = {
    "missing_measurements": r"\b(lesion|mass|nodule|opacity)\b(?!.*\d+\.?\d*\s*(mm|cm))",
    "passive_voice_vague": r"\b(cannot be excluded|not excluded|possible|may represent)\b",
    "unlateralized": r"\b(lung|lobe|kidney|adrenal)\b(?!.*(right|left|bilateral|R |L ))",
}

TERMINOLOGY_PREFERRED = {
    "consolidation": ["infiltrate", "infiltration"],
    "ground-glass opacity": ["ground glass", "GGO"],
    "pleural effusion": ["fluid in the chest", "chest fluid"],
    "atelectasis": ["collapse", "collapsed lung"],
}


# ─── Rule Engine ──────────────────────────────────────────────────────────────

def run_rule_engine(text: str) -> dict:
    """
    Returns rule engine findings:
    - section_scores: dict of section presence (0/1)
    - missing_sections: list of absent required sections
    - critical_flags: list of critical pattern hits
    - terminology_flags: list of non-standard terms
    - base_score: 0-100
    """
    text_lower = text.lower()
    results = {
        "section_scores": {},
        "missing_sections": [],
        "critical_flags": [],
        "terminology_flags": [],
        "base_score": 0,
    }

    # Section detection (40 pts)
    section_pts = 0
    for name, pattern in REQUIRED_SECTIONS.items():
        found = bool(re.search(pattern, text_lower))
        results["section_scores"][name] = found
        if found:
            section_pts += 10
        else:
            results["missing_sections"].append(name)

    # Critical flags (-8 pts each, max -24)
    crit_deductions = 0
    for label, pattern in CRITICAL_PATTERNS.items():
        if re.search(pattern, text_lower):
            results["critical_flags"].append(label)
            crit_deductions = min(crit_deductions + 8, 24)

    # Terminology (-4 pts each, max -20)
    term_deductions = 0
    for preferred, variants in TERMINOLOGY_PREFERRED.items():
        for variant in variants:
            if variant.lower() in text_lower:
                results["terminology_flags"].append(
                    f"Use '{preferred}' instead of '{variant}'"
                )
                term_deductions = min(term_deductions + 4, 20)

    # Length bonus (max 10 pts)
    word_count = len(text.split())
    length_bonus = min(word_count // 20, 10)

    base = section_pts - crit_deductions - term_deductions + length_bonus + 50
    results["base_score"] = max(0, min(100, base))
    return results


def blend_scores(rule_score: int, ai_score: Optional[int]) -> int:
    """Blend rule engine (40%) with AI compliance score (60%)."""
    if ai_score is None:
        return rule_score
    blended = int(rule_score * 0.40 + ai_score * 0.60)
    return max(0, min(100, blended))


def derive_risk_level(ai_output: dict) -> str:
    """Extract risk level from AI output."""
    try:
        return ai_output.get("risk_escalation_engine", {}).get("risk_category", "Low")
    except Exception:
        return "Low"
