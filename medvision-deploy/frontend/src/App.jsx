import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import TextAnalysisPage from "./pages/TextAnalysisPage";
import ImageAnalysisPage from "./pages/ImageAnalysisPage";
import HistoryPage from "./pages/HistoryPage";
import DemoPage from "./pages/DemoPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="text-analysis" element={<TextAnalysisPage />} />
          <Route path="image-analysis" element={<ImageAnalysisPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="demo" element={<DemoPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
