import React, { useState } from "react";
import { runDemo } from "../utils/api";

export default function DemoPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError]   = useState(null);

  const handleRun = async () => {
    setLoading(true); setResult(null); setError(null);
    try {
      setResult(await runDemo());
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header mb-16">
        <h1>🔬 Live Demo Scenario</h1>
        <p className="text-dim mt-8">One-click CT Chest analysis — 2.8 cm right upper lobe spiculated lesion</p>
      </div>

      <div className="card mb-16" style={{ maxWidth: 640 }}>
        <div className="card-header"><h3>Demo Scenario</h3></div>
        <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
          {[
            ["Modality",             "CT Chest (with IV contrast)"],
            ["Clinical Indication",  "Persistent cough, unexplained weight loss, 65-year-old male"],
            ["Observation",          "2.8 cm irregular spiculated lesion, right upper lobe; mildly enlarged mediastinal lymph nodes (station 4R, ~1.2 cm)"],
            ["Expected Output",      "High severity, Risk Score ~82, cT2aN1M0 staging, Urgent escalation"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", gap: 12 }}>
              <span className="text-dim" style={{ minWidth: 160, flexShrink: 0 }}>{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-lg mt-16" onClick={handleRun} disabled={loading} style={{ minWidth: 200 }}>
          {loading ? <><span className="spinner" /> Running Demo…</> : "▶ Run Demo Analysis"}
        </button>
      </div>

      {error && <div className="alert alert-high mb-16">{error}</div>}

      {result && (
        <div style={{ maxWidth: 760 }}>
          <div className="card mb-16">
            <div className="card-header">
              <h3>🫁 {result.modality}</h3>
              <span className={`badge ${result.severity_level === "High" ? "badge-high" : "badge-mod"}`}>{result.severity_level}</span>
            </div>
            <p className="text-dim text-sm mb-12">{result.clinical_indication}</p>
            <div style={{ display: "flex", gap: 24 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "2.5rem", fontWeight: 700, color: "var(--mv-high)" }}>{result.risk_score}</div>
                <div className="text-dim text-xs">Risk Score</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "2.5rem", fontWeight: 700, color: "var(--mv-accent)" }}>{result.model_confidence}%</div>
                <div className="text-dim text-xs">Confidence</div>
              </div>
            </div>
          </div>

          <div className="card mb-16">
            <div className="card-header"><h3>🔍 Detected Findings</h3></div>
            <ul style={{ paddingLeft: 18 }}>
              {result.detected_findings.map((f, i) => <li key={i} style={{ marginBottom: 6, fontSize: 13 }}>{f}</li>)}
            </ul>
          </div>

          <div className="card mb-16">
            <div className="card-header"><h3>🧠 Suggested Impression</h3></div>
            <p style={{ fontStyle: "italic", lineHeight: 1.7, fontSize: 13 }}>{result.suggested_impression}</p>
          </div>

          <div className="card mb-16">
            <div className="card-header"><h3>📋 Recommendation</h3></div>
            <p style={{ lineHeight: 1.8, fontSize: 13 }}>{result.recommendation}</p>
          </div>

          {result.ai_staging?.activated && (
            <div className="card mb-16">
              <div className="card-header"><h3>🔬 AI Staging</h3><span className="badge badge-purple">TNM</span></div>
              <div style={{ display: "inline-block", padding: "6px 14px", background: "rgba(26,188,176,0.1)", border: "1px solid rgba(26,188,176,0.3)", borderRadius: 6, fontFamily: "monospace", fontSize: 15, fontWeight: 600, color: "#5EEAD4", marginBottom: 8 }}>
                {result.ai_staging.suspected_TNM}
              </div>
              <p style={{ fontSize: 13, marginTop: 6 }}>{result.ai_staging.lymph_node_station_standardized}</p>
              <p style={{ fontSize: 12, color: "var(--mv-text-dim)", marginTop: 6 }}>{result.ai_staging.staging_explanation}</p>
            </div>
          )}

          <p className="disclaimer-bar">{result.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
