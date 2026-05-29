import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVilla } from "../services/api";
import { Sparkles, Map, Info } from "lucide-react";

function Home() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("role");
  const isLoggedIn = !!userId;

  useEffect(() => {
    // Fetch generic info from database (no userId required for public page details)
    getVilla(null)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error("Error loading villa details:", err);
      });
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "Saturday, October 24th";
    try {
      const options = { weekday: 'long', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('en-US', options);
    } catch (e) {
      return "Saturday, October 24th";
    }
  };

  const formatYear = (dateString) => {
    if (!dateString) return "11:00 AM onwards";
    try {
      const time = new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      return `${time} onwards`;
    } catch (e) {
      return "11:00 AM onwards";
    }
  };

  const generic = data?.generic;

  return (
    <div className="page-container" style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <div className="content-wrapper" style={{ flex: 1 }}>
        <div className="welcome-hero">
          <h2 className="welcome-title-pre">You are warmly invited to</h2>
          <h1 className="welcome-title">{generic?.villaName || "Serene Palms"}</h1>
          <p className="welcome-subtitle">
            {generic?.welcomeMessage || "A sanctuary of light, warmth, and quiet elegance."}
          </p>

          <div className="welcome-actions">
            {isLoggedIn ? (
              <button className="btn-primary" style={{ height: "48px", padding: "0 28px", fontSize: "1rem" }} onClick={() => navigate(role === "admin" ? "/admin" : "/dashboard")}>
                Go to Dashboard
              </button>
            ) : (
              <>
                <button className="btn-primary" style={{ height: "48px", padding: "0 28px", fontSize: "1rem" }} onClick={() => navigate("/login")}>
                  Register to Attend
                </button>
                <button className="btn-secondary" style={{ height: "48px", padding: "0 28px", fontSize: "1rem" }} onClick={() => navigate("/villa")}>
                  Browse as Guest
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid-3" style={{ marginTop: "60px" }}>
          {/* Card 1: Housewarming */}
          <div className="card">
            <div className="card-icon-container">
              <Sparkles size={28} />
            </div>
            <h3 className="card-title">Housewarming</h3>
            <p className="card-text" style={{ fontWeight: "600", color: "var(--text-color)", marginBottom: "4px" }}>
              {generic?.eventDate ? formatDate(generic.eventDate) : "Saturday, October 24th"}
            </p>
            <p className="card-text">
              {generic?.eventDate ? formatYear(generic.eventDate) : "11:00 AM onwards"}
            </p>
          </div>

          {/* Card 2: The Estate */}
          <div className="card">
            <div className="card-icon-container">
              <Map size={28} />
            </div>
            <h3 className="card-title">The Estate</h3>
            <p className="card-text" style={{ fontWeight: "600", color: "var(--text-color)", marginBottom: "4px" }}>
              {generic?.plotSize || "8,000 sq ft plot"}
            </p>
            <p className="card-text">
              {generic?.mainEntrance || "South-facing entrance"}
            </p>
          </div>

          {/* Card 3: The Aesthetic */}
          <div className="card">
            <div className="card-icon-container">
              <Info size={28} />
            </div>
            <h3 className="card-title">The Aesthetic</h3>
            <p className="card-text" style={{ fontWeight: "600", color: "var(--text-color)", marginBottom: "4px" }}>
              {generic?.livingRoomTheme || "Warm Mediterranean"}
            </p>
            <p className="card-text">
              Terracotta & Cream palette
            </p>
          </div>
        </div>
      </div>

      <footer>
        <p className="font-serif" style={{ fontStyle: "italic", fontSize: "1.1rem", marginBottom: "8px" }}>
          {generic?.villaName || "Serene Palms"}
        </p>
        <p style={{ fontSize: "0.85rem", opacity: 0.8 }}>A digital concierge experience.</p>
      </footer>
    </div>
  );
}

export default Home;
