import React, { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import "./Layout.css";

const NAV_ITEMS = [
  { path: "/",               icon: "⬛", label: "Dashboard" },
  { path: "/text-analysis",  icon: "📄", label: "Text QA" },
  { path: "/image-analysis", icon: "🫁", label: "Image Analysis" },
  { path: "/history",        icon: "🗂", label: "History" },
  { path: "/demo",           icon: "🔬", label: "Demo" },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`layout ${collapsed ? "layout--collapsed" : ""}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">🏥</span>
            {!collapsed && (
              <div>
                <div className="logo-title">MedVision</div>
                <div className="logo-sub">AI Pro 2.0</div>
              </div>
            )}
          </div>
          <button className="sidebar-toggle btn btn-ghost btn-sm" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? "▶" : "◀"}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ path, icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) => `nav-item ${isActive ? "nav-item--active" : ""}`}
              title={collapsed ? label : undefined}
            >
              <span className="nav-icon">{icon}</span>
              {!collapsed && <span className="nav-label">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="sidebar-footer">
            <div className="disclaimer-bar">
              ⚠️ Prototype demo only.<br />Not for clinical use.
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-breadcrumb text-dim text-sm">MedVision AI Pro 2.0</span>
          </div>
          <div className="topbar-right">
            <span className="badge badge-teal">PRO 2.0</span>
            <span className="text-dim text-sm">DEMO MODE</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
