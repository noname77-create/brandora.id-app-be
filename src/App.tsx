import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Layout/Sidebar";
import MobileNav from "./components/Layout/MobileNav";
import Dashboard from "./components/Dashboard/Dashboard";
import SocialMediaKit from "./components/SocialMediaKit/SocialMediaKit";
import TemplateEditor from "./components/Editor/TemplateEditor";
import BankIdeation from "./components/BankIdeation/BankIdeation";
import ContentPlanning from "./components/ContentPlanning/ContentPlanning";
import PerformanceReport from "./components/PerformanceReport/PerformanceReport";
import ConsultationExpert from "./components/ConsultationExpert/ConsultationExpert";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import Profile from "./components/Profile/Profile";
import Settings from "./components/Settings/Settings";

function App() {
  const navigate = useNavigate(); // ✅ DIBUAT
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const isEditorPage = location.pathname.startsWith("/editor");

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // HALAMAN AUTH (login/register)
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  if (isAuthPage) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <Login
              onLogin={() => {
                setIsAuthenticated(true);
                navigate("/"); // pindah ke dashboard setelah login
              }}
              onGoRegister={() => navigate("/register")} // ✅ FIX
            />
          }
        />

        <Route
          path="/register"
          element={
            <Register
              onSuccess={() => navigate("/login")}
              onGoLogin={() => navigate("/login")} 
                 // balik ke login setelah daftar
            />
          }
        />
      </Routes>
    );
  }

  // PROTECT ROUTES
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {!isMobile && !isEditorPage && (
        <Sidebar onLogout={() => {
          setIsAuthenticated(false);
          navigate("/login");
        }} />
      )}

      <div
        className={`${
          !isMobile && !isEditorPage ? "ml-64" : ""
        } ${isMobile && !isEditorPage ? "pb-16" : ""}`}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/social-media-kit" element={<SocialMediaKit />} />
          <Route path="/editor/:templateId?" element={<TemplateEditor />} />
          <Route path="/bank-ideation" element={<BankIdeation />} />
          <Route path="/content-planning" element={<ContentPlanning />} />
          <Route path="/performance-report" element={<PerformanceReport />} />
          <Route path="/consultation-expert" element={<ConsultationExpert />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>

      {isMobile && !isEditorPage && <MobileNav />}
    </div>
  );
}

export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}
