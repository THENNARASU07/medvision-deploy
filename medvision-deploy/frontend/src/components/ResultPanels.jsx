import React, { useState } from "react";
import "./ResultPanels.css";

// ─── Helpers ───────────────────────────────────────────────────────────────────

function severityClass(sev) {
  if (!sev) return "";
  const s = sev.toLowerCase();
  if (s.includes("high")) return "sv-high";
  if (s.includes("mod"))  return "sv-mod";
  return "sv-doc";
}

function severityBadgeClass(sev) {
  if (!sev) return "badge badge-info";
  const s = sev.toLowerCase();
  if (s.includes("high")) return "badge badge-high";
  if (s.includes("mod"))  return "badge badge-mod";
  return "badge badge-info";
}

function triageClass(level) {
  const l = (level || "").toLowerCase();
  if (l === "immediate") return "triage-immediate";
  if (l === "urgent")    return "triage-urgent";
  if (l === "priority")  return "triage-priority";
  return "triage-routine";
}

function riskColor(pct) {
  if (pct >= 70) return "var(--mv-high)";
  if (pct >= 40) return "var(--mv-mod)";
  return "var(--mv-low)";
}

function scoreColor(score) {
  if (score >= 80) return "var(--mv-low)";
  if (score >= 60) return "var(--mv-mod)";
  return "var(--mv-high)";
}

function AutoFix({ text }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="auto-fix" onClick={copy} title="Click to copy">
      <span className="auto-fix-label">AUTO-FIX</span>
      <span>{text}</span>
      {copied && <span className="auto-fix-copied">✓ Copied</span>}
    </div>
  );
}

function IssueCard({ item }) {
  return (
    <div className={`issue-card ${severityClass(item.severity)}`}>
      <div className="issue-header">
        <span className={severityBadgeClass(item.severity)}>{item.severity}</span>
        <span className="issue-title">{item.issue}</span>
      </div>
      {item.explanation && <p className="issue-explanation">{item.explanation}</p>}
      <AutoFix text={item.auto_fix_text} />
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function ResultPanels({ result }) {
  const ai  = result?.ai || {};
  const cs  = ai.compliance_score || {};
  const si  = ai.structured_impression || {};
  const stg = ai.ai_staging_assistant || {};
  const rsk = ai.risk_escalation_engine || {};
  const tri = ai.dynamic_triage_timer || {};
  const jb  = ai.ai_clinical_justification_block || {};
  const mc  = ai.model_confidence || {};
  const ci  = ai.critical_issues || [];
  const rv  = ai.rule_violations || [];
  const is_ = ai.improvement_suggestions || [];

  const totalScore = result?.compliance_score ?? cs.overall_score ?? 0;
  const triage = tri.urgency_level || "Routine";

  return (
    <div className="result-panels">
      {/* ── Score Header ──────────────────────────────────────────────── */}
      <div className="score-header card mb-16">
        <div className="score-header-top">
          <div className="score-circle" style={{ "--color": scoreColor(totalScore) }}>
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" className="score-track" />
              <circle
                cx="40" cy="40" r="34"
                className="score-fill"
                style={{
                  strokeDashoffset: 213.6 - (213.6 * totalScore) / 100,
                  stroke: scoreColor(totalScore),
                }}
              />
            </svg>
            <span className="score-num" style={{ color: scoreColor(totalScore) }}>{totalScore}</span>
          </div>
          <div className="score-meta">
            <div className="flex items-center gap-8 mb-8">
              <h2>Compliance Score</h2>
              <span className="badge badge-purple">PRO 2.0</span>
              <span className={`triage-chip ${triageClass(triage)}`}>{triage}</span>
            </div>
            <div className="compliance-bars">
              {[
                ["Completeness", cs.completeness],
                ["Impression", cs.impression_consistency],
                ["Terminology", cs.terminology_standardization],
              ].map(([label, val]) => (
                <div key={label} className="comp-bar-row">
                  <span className="comp-bar-label">{label}</span>
                  <div className="progress-bar flex-1">
                    <div className="progress-fill" style={{ width: `${val || 0}%`, background: scoreColor(val || 0) }} />
                  </div>
                  <span className="comp-bar-val">{val ?? "—"}</span>
                </div>
              ))}
            </div>
            {cs.explanation && <p className="text-dim text-sm mt-8">{cs.explanation}</p>}
          </div>
          {/* Confidence meter */}
          <div className="conf-panel">
            <div className="text-xs text-dim mb-8" style={{ textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Confidence</div>
            <div className="conf-meter">
              <div
                className="conf-fill"
                style={{
                  width: `${mc.confidence_percentage || 0}%`,
                  background: scoreColor(mc.confidence_percentage || 0),
                }}
              />
            </div>
            <div className="conf-val" style={{ color: scoreColor(mc.confidence_percentage || 0) }}>
              {mc.confidence_percentage ?? 0}%
            </div>
            {mc.low_confidence_alert && <div className="badge badge-mod mt-8">⚠ Low Confidence</div>}
            {mc.overconfidence_alert  && <div className="badge badge-high mt-8">⚠ Overconfidence Alert</div>}
          </div>
        </div>
        <div className="risk-level-row">
          <span className="text-dim text-sm">Risk Level:</span>
          <span className={`badge ${result?.risk_level === "High" ? "badge-high" : result?.risk_level === "Intermediate" ? "badge-mod" : "badge-low"}`}>
            {result?.risk_level || rsk.risk_category || "—"}
          </span>
          {rsk.escalation_required && <span className="badge badge-high">🚨 Escalation Required</span>}
        </div>
      </div>

      {/* ── Risk Escalation ────────────────────────────────────────────── */}
      {rsk.malignancy_risk_percentage !== undefined && (
        <div className="card mb-16">
          <div className="card-header"><h3>🔴 Risk Escalation Engine</h3>
            <span className={`badge ${rsk.risk_category === "High" ? "badge-high" : rsk.risk_category === "Intermediate" ? "badge-mod" : "badge-low"}`}>
              {rsk.risk_category}
            </span>
          </div>
          <div className="risk-gauge-wrap">
            <div className="risk-gauge">
              <div className="risk-gauge-fill" style={{
                width: `${rsk.malignancy_risk_percentage}%`,
                background: `linear-gradient(90deg, var(--mv-low), var(--mv-mod) 50%, var(--mv-high))`,
              }} />
            </div>
            <span className="risk-pct" style={{ color: riskColor(rsk.malignancy_risk_percentage) }}>
              {rsk.malignancy_risk_percentage}%
            </span>
          </div>
          <p className="text-sm text-dim mb-8">Estimated Malignancy Risk</p>
          {rsk.recommended_action && (
            <div className="alert alert-high">{rsk.recommended_action}</div>
          )}
        </div>
      )}

      {/* ── Critical Issues ────────────────────────────────────────────── */}
      {ci.length > 0 && (
        <div className="card mb-16">
          <div className="card-header"><h3>🚨 Critical Issues <span className="badge badge-high ml-8">{ci.length}</span></h3></div>
          <div className="issue-list">{ci.map((item, i) => <IssueCard key={i} item={item} />)}</div>
        </div>
      )}

      {/* ── Rule Violations ───────────────────────────────────────────── */}
      {rv.length > 0 && (
        <div className="card mb-16">
          <div className="card-header"><h3>⚠️ Rule Violations <span className="badge badge-mod ml-8">{rv.length}</span></h3></div>
          <div className="issue-list">{rv.map((item, i) => <IssueCard key={i} item={item} />)}</div>
        </div>
      )}

      {/* ── Suggestions ──────────────────────────────────────────────── */}
      {is_.length > 0 && (
        <div className="card mb-16">
          <div className="card-header"><h3>💡 Improvement Suggestions</h3></div>
          <div className="issue-list">
            {is_.map((s, i) => (
              <div key={i} className="issue-card sv-doc">
                <p className="issue-title">{s.suggestion}</p>
                <AutoFix text={s.auto_fix_text} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Structured Impression ────────────────────────────────────── */}
      {si.text && (
        <div className="card mb-16">
          <div className="card-header">
            <h3>🧠 AI Structured Impression</h3>
            {si.guideline_aligned && <span className="badge badge-low">✓ Guideline-Aligned</span>}
          </div>
          <div className="impression-box">{si.text}</div>
          <p className="text-faint text-xs mt-8">AI-generated prototype impression. Not for clinical use.</p>
        </div>
      )}

      {/* ── TNM Staging ──────────────────────────────────────────────── */}
      {stg.activated && (
        <div className="card mb-16">
          <div className="card-header"><h3>🔬 AI Staging Assistant</h3><span className="badge badge-purple">TNM</span></div>
          {stg.suspected_TNM && <div className="tnm-badge">{stg.suspected_TNM}</div>}
          {stg.lymph_node_station_standardized && (
            <p className="text-sm mt-8"><span className="text-dim">Lymph Node Station:</span> {stg.lymph_node_station_standardized}</p>
          )}
          {stg.staging_explanation && <p className="text-sm text-dim mt-8">{stg.staging_explanation}</p>}
          <p className="text-faint text-xs mt-12">Provisional staging only — clinical correlation required.</p>
        </div>
      )}

      {/* ── Triage Timer ─────────────────────────────────────────────── */}
      {tri.urgency_level && (
        <div className="card mb-16">
          <div className="card-header">
            <h3>⏱ Dynamic Triage Timer</h3>
            <span className={`triage-chip ${triageClass(triage)}`}>{triage}</span>
          </div>
          <p className="text-sm"><span className="text-dim">Follow-up window:</span> <strong>{tri.recommended_followup_time}</strong></p>
          {tri.justification && <p className="text-sm text-dim mt-8">{tri.justification}</p>}
        </div>
      )}

      {/* ── Clinical Justification ───────────────────────────────────── */}
      {jb.reasoning_summary && (
        <div className="card mb-16">
          <div className="card-header"><h3>📋 Clinical Justification Block</h3></div>
          <p className="text-sm mb-12">{jb.reasoning_summary}</p>
          {jb.supporting_findings?.length > 0 && (
            <div className="findings-chips mb-12">
              {jb.supporting_findings.map((f, i) => (
                <span key={i} className="finding-chip">{f}</span>
              ))}
            </div>
          )}
          {jb.guideline_reference_logic && (
            <p className="text-sm text-dim">{jb.guideline_reference_logic}</p>
          )}
        </div>
      )}

      <p className="disclaimer-bar mt-16">
        {result?.disclaimer || "Simulated prototype output for documentation testing only"}
      </p>
    </div>
  );
}
