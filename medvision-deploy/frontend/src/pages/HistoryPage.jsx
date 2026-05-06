import React, { useState, useEffect, useCallback } from "react";
import { fetchHistory, deleteRecord } from "../utils/api";

const RISK_COLORS = { High: "badge-high", Intermediate: "badge-mod", Low: "badge-low" };

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [filters, setFilters] = useState({ type: "", risk_level: "" });
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchHistory({ page, page_size: 20, ...filters });
      setRecords(res.records || []);
      setTotal(res.total || 0);
    } catch {}
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    await deleteRecord(id);
    load();
  };

  const setFilter = (k, v) => { setFilters((f) => ({ ...f, [k]: v })); setPage(1); };

  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <div className="page-header mb-16">
        <h1>Analysis History</h1>
        <p className="text-dim mt-8">{total} total records</p>
      </div>

      {/* Filters */}
      <div className="card mb-16" style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <label className="form-label">Type</label>
            <select className="form-select" style={{ width: 140 }} value={filters.type} onChange={(e) => setFilter("type", e.target.value)}>
              <option value="">All Types</option>
              <option value="text">Text QA</option>
              <option value="image">Image</option>
            </select>
          </div>
          <div>
            <label className="form-label">Risk Level</label>
            <select className="form-select" style={{ width: 160 }} value={filters.risk_level} onChange={(e) => setFilter("risk_level", e.target.value)}>
              <option value="">All Levels</option>
              <option value="High">High</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 18 }} onClick={load}>↻ Refresh</button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: "center", padding: 40 }}><div className="spinner spinner-lg" style={{ margin: "0 auto" }} /></div>
        ) : records.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40 }} className="text-dim">No records found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Type</th>
                  <th>Modality</th>
                  <th>Risk</th>
                  <th>Score</th>
                  <th>Summary</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="text-dim text-sm" style={{ whiteSpace: "nowrap" }}>
                      {new Date(r.timestamp).toLocaleString()}
                    </td>
                    <td><span className="badge badge-info">{r.type}</span></td>
                    <td className="text-sm">{r.modality || "—"}</td>
                    <td><span className={`badge ${RISK_COLORS[r.risk_level] || "badge-low"}`}>{r.risk_level}</span></td>
                    <td className="text-sm">{r.compliance_score ?? "—"}</td>
                    <td className="text-dim text-sm" style={{ maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {r.summary || "—"}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm text-high" onClick={() => handleDelete(r.id)}>🗑</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "12px 0 4px" }}>
            <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>◀ Prev</button>
            <span className="text-dim text-sm" style={{ alignSelf: "center" }}>Page {page} / {totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next ▶</button>
          </div>
        )}
      </div>
    </div>
  );
}
