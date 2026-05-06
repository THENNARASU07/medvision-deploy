import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: BASE,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

// ─── Text Analysis ─────────────────────────────────────────────────────────────
export async function analyzeText(payload) {
  const { data } = await api.post("/api/analysis/text", payload);
  return data;
}

// ─── Image Analysis ────────────────────────────────────────────────────────────
export async function analyzeImage(payload) {
  const { data } = await api.post("/api/image/analyze", payload);
  return data;
}

export async function runDemo() {
  const { data } = await api.post("/api/image/demo");
  return data;
}

// ─── History ───────────────────────────────────────────────────────────────────
export async function fetchHistory({ page = 1, page_size = 20, type, risk_level } = {}) {
  const params = { page, page_size };
  if (type) params.type = type;
  if (risk_level) params.risk_level = risk_level;
  const { data } = await api.get("/api/history", { params });
  return data;
}

export async function deleteRecord(id) {
  await api.delete(`/api/history/${id}`);
}

// ─── Health ────────────────────────────────────────────────────────────────────
export async function checkHealth() {
  const { data } = await api.get("/api/health");
  return data;
}

export default api;
