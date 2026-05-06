import React, { useState } from "react";
import { analyzeText } from "../utils/api";
import ResultPanels from "../components/ResultPanels";
import "./TextAnalysisPage.css";

const SAMPLE_REPORT = `CLINICAL INDICATION: 65-year-old male with persistent cough and weight loss.

TECHNIQUE: CT of the chest with IV contrast.

FINDINGS:
There is a 2.8 cm irregular spiculated lesion in the right upper lobe (series 3, image 44). The lesion demonstrates pleural tethering. No satellite nodules are identified.
Mediastinal lymph nodes are mildly enlarged with a short axis of 1.2 cm at station 4R.
The airways are patent. No pleural effusion. Visualized osseous structures show no acute abnormality.

IMPRESSION:
2.8 cm spiculated right upper lobe lesion with ipsilateral mediastinal lymphadenopathy, highly suspicious for primary lung malignancy. PET-CT and tissue sampling recommended.`;

export default function TextAnalysisPage() {
  const [form, setForm] = useState({
    report_text: "",
    modality: "CT",
    specialty: "Radiology",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.report_text.trim()) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const res = await analyzeText(form);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-analysis-page">
      <div className="page-header mb-16">
        <h1>Text QA Analysis</h1>
        <p className="text-dim mt-8">MedVision AI Pro 2.0 · 9-block clinical schema · Severity tagging · Auto-fix · TNM staging</p>
      </div>

      <div className="ta-layout">
        {/* Input panel */}
        <div className="ta-input">
          <div className="card">
            <div className="card-header">
              <h3>Report Input</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => set("report_text", SAMPLE_REPORT)}>
                Load Sample
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-row mb-12">
                <div>
                  <label className="form-label">Modality</label>
                  <select className="form-select" value={form.modality} onChange={(e) => set("modality", e.target.value)}>
                    {["CT", "MRI", "X-Ray", "PET-CT", "Ultrasound", "Mammography"].map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Specialty</label>
                  <select className="form-select" value={form.specialty} onChange={(e) => set("specialty", e.target.value)}>
                    {["Radiology", "Pathology", "Cardiology", "Neurology", "Oncology"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-12">
                <label className="form-label">Report Text</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 300 }}
                  value={form.report_text}
                  onChange={(e) => set("report_text", e.target.value)}
                  placeholder="Paste or type the radiology report here…"
                  required
                />
                <div className="text-faint text-xs mt-8">
                  {form.report_text.length} chars / {form.report_text.split(/\s+/).filter(Boolean).length} words
                </div>
              </div>

              <button className="btn btn-primary w-full btn-lg" disabled={loading || !form.report_text.trim()}>
                {loading ? (
                  <><span className="spinner" /> Analyzing with AI Pro 2.0…</>
                ) : (
                  "▶ Run Pro 2.0 Analysis"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Results panel */}
        <div className="ta-results">
          {error && (
            <div className="alert alert-high mb-16">
              <strong>Analysis Error:</strong> {error}
            </div>
          )}
          {!result && !loading && !error && (
            <div className="empty-state card">
              <div style={{ fontSize: 48 }}>📋</div>
              <div className="mt-12 text-dim">Results will appear here after analysis.</div>
              <div className="text-faint text-sm mt-8">Use "Load Sample" to try a demo report.</div>
            </div>
          )}
          {loading && (
            <div className="empty-state card">
              <div className="spinner spinner-lg" />
              <div className="mt-12 text-dim">Running MedVision AI Pro 2.0…</div>
            </div>
          )}
          {result && <ResultPanels result={result} />}
        </div>
      </div>
    </div>
  );
}
