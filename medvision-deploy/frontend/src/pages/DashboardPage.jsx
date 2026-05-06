import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkHealth, fetchHistory } from "../utils/api";
import "./DashboardPage.css";

const STAT_CARDS = [
  { label: "Text QA Analyses",   key: "text",  icon: "📄", color: "var(--mv-accent)" },
  { label: "Image Analyses",     key: "image", icon: "🫁", color: "var(--mv-teal)" },
  { label: "High Risk Reports",  key: "high",  icon: "🚨", color: "var(--mv-high)" },
  { label: "Avg Compliance",     key: "avg",   icon: "📊", color: "var(--mv-purple-soft)" },
];

export default function DashboardPage() {
  const [health, setHealth] = useState(null);
  const [stats, setStats] = useState({ text: 0, image: 0, high: 0, avg: "—" });

  useEffect(() => {
    checkHealth().then(setHealth).catch(() => setHealth({ status: "unreachable" }));
    fetchHistory({ page_size: 100 }).then((res) => {
      const records = res.records || [];
      const text = records.filter((r) => r.type === "text").length;
      const image = records.filter((r) => r.type === "image").length;
      const high = records.filter((r) => r.risk_level === "High").length;
      const scores = records.filter((r) => r.compliance_score).map((r) => r.compliance_score);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : "—";
      setStats({ text, image, high, avg });
    }).catch(() => {});
  }, []);

  return (
    <div className="dashboard">
      <div className="page-header mb-16">
        <h1>Clinical Intelligence Dashboard</h1>
        <p className="text-dim mt-8">MedVision AI Pro 2.0 — Prototype Demo</p>
      </div>

      {/* System status */}
      <div className={`health-bar mb-16 ${health?.status === "healthy" ? "health-ok" : "health-warn"}`}>
        <span>⬤ API Status:</span>
        <strong>{health ? health.status.toUpperCase() : "Checking…"}</strong>
        {health?.status !== "healthy" && (
          <span className="text-dim text-sm ml-8">Make sure the backend is running on port 8000</span>
        )}
      </div>

      {/* Stats */}
      <div className="stats-grid mb-24">
        {STAT_CARDS.map(({ label, key, icon, color }) => (
          <div className="stat-card card" key={key}>
            <div className="stat-icon" style={{ color }}>{icon}</div>
            <div className="stat-val" style={{ color }}>{stats[key]}</div>
            <div className="stat-label text-dim text-sm">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <h3 className="mb-12">Quick Actions</h3>
      <div className="actions-grid mb-24">
        {[
          { to: "/text-analysis",  icon: "📄", title: "Text QA Analysis",   desc: "Analyze radiology report text with Pro 2.0 AI engine" },
          { to: "/image-analysis", icon: "🫁", title: "Image Analysis",      desc: "Simulate AI imaging findings with clinical output" },
          { to: "/demo",           icon: "🔬", title: "Run Demo Scenario",   desc: "Instant CT Chest demo — no input required" },
          { to: "/history",        icon: "🗂", title: "View History",        desc: "Browse all past analyses with filters" },
        ].map(({ to, icon, title, desc }) => (
          <Link to={to} className="action-card card" key={to}>
            <div className="action-icon">{icon}</div>
            <div>
              <div className="action-title">{title}</div>
              <div className="text-dim text-sm mt-8">{desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="disclaimer-bar">
        ⚠️ MedVision AI Pro 2.0 is a PROTOTYPE SIMULATOR for documentation testing only. 
        All outputs are AI-generated simulations and must NOT be used for clinical decision-making.
      </div>
    </div>
  );
}
