import React, { useEffect, useRef } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Portfolio from "./Portfolio.jsx";
import AdminLogin from "./AdminLogin.jsx";
import AdminDashboard from "./AdminDashboard.jsx";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("adminToken");

  return token ? children : <Navigate to="/admin/login" replace />;
}

function VisitorTracker() {
  const location = useLocation();
  const lastTrackedKey = useRef(null);

  useEffect(() => {
    if (lastTrackedKey.current === location.key) return;

    lastTrackedKey.current = location.key;

    // Admin pages ko track nahi karna
    if (location.pathname.startsWith("/admin")) return;

    // Logged-in admin ki visits track nahi karna
    if (localStorage.getItem("adminToken")) return;

    const API_URL = (
      import.meta.env.VITE_API_URL || "http://localhost:5000"
    ).replace(/\/$/, "");

    let sessionId = sessionStorage.getItem("visitorSessionId");

    if (!sessionId) {
      sessionId =
        window.crypto?.randomUUID?.() ||
        `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      sessionStorage.setItem("visitorSessionId", sessionId);
    }

    fetch(`${API_URL}/api/visitors/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        page: location.pathname,
        referrer: document.referrer || "Direct",
      }),
    }).catch((error) => {
      console.error("Visitor tracking failed:", error);
    });
  }, [location.key, location.pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <VisitorTracker />

      <Routes>
        <Route path="/" element={<Portfolio />} />

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}