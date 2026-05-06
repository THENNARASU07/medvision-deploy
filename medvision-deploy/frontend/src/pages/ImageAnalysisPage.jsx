import React, { useState } from "react";
import { analyzeImage } from "../utils/api";
import "./ImageAnalysisPage.css";

export default function ImageAnalysisPage() {
  const [form, setForm] = useState({
    modality: "CT Chest",
    clinical_indication: "",
    image_observations: "",
    patient_age: "",
    patient_sex: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setResult(null); setError(null);
    try {
      const payload = { ...form, patient_age: form.patient_age ? parseInt(form.patient_age) : undefined };
      const res = await analyzeImage(payload);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const severityBadge = (s) => {
    if (s === "High") return "badge badge-high";
    if (s === "Moderate") return "badge badge-mod";
    return "badge badge-low";
  };

  return (
    <div className="image-analysis-page">
      <div className="page-header mb-16">
        <h1>Image Analysis (Simulated)</h1>
        <p className="text-dim mt-8">AI-powered imaging simulation — enter modality, indication, and observations</p>
      </div>

      <div className="ia-layout">
        {/* Form */}
        <div className="ia-input card">
          <div className="card-header"><h3>Input Parameters</h3></div>
          <form onSubmit={handleSubmit}>
            <div className="mb-12">
              <label className="form-label">Modality</label>
              <select className="form-select" value={form.modality} onChange={(e) => set("modality", e.target.value)}>
                {["CT Chest", "CT Abdomen", "CT Head", "MRI Brain", "MRI Spine", "PET-CT", "X-Ray Chest", "Ultrasound Abdomen"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-row mb-12">
              <div>
                <label className="form-label">Patient Age</label>
                <input className="form-input" type="number" min={0} max={120} placeholder="e.g. 65"
                  value={form.patient_age} onChange={(e) => set("patient_age", e.target.value)} />
              </div>
              <div>
                <label className="form-label">Sex</label>
                <select className="form-select" value={form.patient_sex} onChange={(e) => set("patient_sex", e.target.value)}>
                  <option value="">Not specified</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
            </div>
            <div className="mb-12">
              <label className="form-label">Clinical Indication</label>
              <input className="form-input" required placeholder="e.g. Persistent cough, weight loss"
                value={form.clinical_indication} onChange={(e) => set("clinical_indication", e.target.value)} />
            </div>
            <div className="mb-16">
              <label className="form-label">Image Observations (described)</label>
              <textarea className="form-textarea" required
                placeholder="e.g. 2.8 cm irregular spiculated lesion in right upper lobe with mildly enlarged mediastinal lymph nodes…"
                value={form.image_observations} onChange={(e) => set("image_observations", e.target.value)} />
            </div>
            <button className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner" /> Analyzing…</> : "▶ Run Image Analysis"}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="ia-results">
          {error && <div className="alert alert-high mb-16"><strong>Error:</strong> {error}</div>}
          {!result && !loading && (
            <div className="empty-state card"><div style={{ fontSize: 48 }}>🫁</div><div className="mt-12 text-dim">Image analysis results will appear here.</div></div>
          )}
          {loading && (
            <div className="empty-state card"><div className="spinner spinner-lg" /><div className="mt-12 text-dim">Running AI analysis…</div></div>
          )}
          {result && (
            <div>
              {/* Header */}
              <div className="card mb-16">
                <div className="card-header">
                  <div>
                    <h3>{result.modality}</h3>
                    <p className="text-dim text-sm">{result.clinical_indication}</p>
                  </div>
                  <span className={severityBadge(result.severity_level)}>{result.severity_level}</span>
                </div>
                <div className="ia-scores">
                  <div className="ia-score-box">
                    <div className="ia-score-val" style={{ color: result.risk_score >= 70 ? "var(--mv-high)" : result.risk_score >= 40 ? "var(--mv-mod)" : "var(--mv-low)" }}>
                      {result.risk_score}
                    </div>
                    <div className="text-dim text-xs">Risk Score</div>
                  </div>
                  <div className="ia-score-box">
                    <div className="ia-score-val" style={{ color: "var(--mv-accent)" }}>{result.model_confidence}%</div>
                    <div className="text-dim text-xs">Confidence</div>
                  </div>
                </div>
              </div>

              {/* Findings */}
              <div className="card mb-16">
                <div className="card-header"><h3>🔍 Detected Findings</h3></div>
                <ul className="findings-list">
                  {result.detected_findings.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>

              {/* Impression */}
              <div className="card mb-16">
                <div className="card-header"><h3>🧠 Suggested Impression</h3></div>
                <div className="impression-box">{result.suggested_impression}</div>
              </div>

              {/* Recommendation */}
              <div className="card mb-16">
                <div className="card-header"><h3>📋 Recommendation</h3></div>
                <p className="text-sm" style={{ lineHeight: 1.8 }}>{result.recommendation}</p>
              </div>

              {/* TNM Staging */}
              {result.ai_staging?.activated && (
                <div className="card mb-16">
                  <div className="card-header"><h3>🔬 AI Staging</h3><span className="badge badge-purple">TNM</span></div>
                  <div className="tnm-badge">{result.ai_staging.suspected_TNM}</div>
                  <p className="text-sm mt-8">{result.ai_staging.lymph_node_station_standardized}</p>
                  <p className="text-sm text-dim mt-8">{result.ai_staging.staging_explanation}</p>
                </div>
              )}

              <p className="disclaimer-bar">{result.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
