import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVilla } from "../services/api";
import { Sparkles, Map, Info, ChevronLeft, ChevronRight, Layers, Home as HomeIcon } from "lucide-react";

function Home() {
  const [data, setData] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("role");
  const isLoggedIn = !!userId;

  useEffect(() => {
    if (isLoggedIn) {
      navigate(role === "admin" ? "/admin" : "/dashboard");
    }
  }, [isLoggedIn, role, navigate]);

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
  const images = generic?.images || [];

  return (
    <div className="page-container" style={{ display: "flex", flexDirection: "column", minHeight: "100vh", padding: "40px 20px" }}>
      <div className="content-wrapper" style={{ flex: 1, maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
        
        {/* Two-Column Premium Hero Section */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
          gap: "40px", 
          alignItems: "center", 
          marginBottom: "60px",
          backgroundColor: "rgba(255, 255, 255, 0.5)",
          borderRadius: "24px",
          padding: "30px",
          backdropFilter: "blur(10px)",
          border: "1px solid var(--card-border)"
        }}>
          {/* Left Column: Invitation Content */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div>
              <span className="badge" style={{ backgroundColor: "rgba(180, 140, 100, 0.15)", color: "var(--accent-color)", padding: "6px 12px", borderRadius: "12px", fontSize: "0.85rem", fontWeight: "700" }}>
                Exclusive Invitation
              </span>
              <h2 className="welcome-title-pre" style={{ marginTop: "16px", marginBottom: "4px" }}>You are warmly invited to</h2>
              <h1 className="welcome-title" style={{ fontSize: "2.8rem", margin: "0 0 16px 0", color: "var(--primary-color)", lineHeight: "1.1" }}>
                {generic?.villaName || "Serene Palms"}
              </h1>
              <p className="welcome-subtitle" style={{ fontSize: "1.1rem", lineHeight: "1.6", color: "var(--text-secondary)" }}>
                {generic?.welcomeMessage || "A sanctuary of light, warmth, and quiet elegance."}
              </p>
            </div>

            <div className="welcome-actions" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button 
                className="btn-primary" 
                style={{ height: "48px", padding: "0 28px", fontSize: "1rem" }} 
                onClick={() => navigate("/login", { state: { isLogin: true } })}
              >
                Sign In
              </button>
              <button 
                className="btn-secondary" 
                style={{ height: "48px", padding: "0 28px", fontSize: "1rem" }} 
                onClick={() => navigate("/login", { state: { isLogin: false } })}
              >
                Register
              </button>
            </div>
          </div>

          {/* Right Column: Database Image Slideshow */}
          <div style={{ 
            height: "360px", 
            borderRadius: "20px", 
            overflow: "hidden", 
            position: "relative", 
            boxShadow: "0 12px 28px rgba(0,0,0,0.08)",
            border: "1px solid var(--card-border)"
          }}>
            {images.length > 0 ? (
              <div style={{ width: "100%", height: "100%", position: "relative" }}>
                <img 
                  src={images[currentImageIndex]} 
                  alt={`Villa View ${currentImageIndex + 1}`} 
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                />
                
                {images.length > 1 && (
                  <>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                      }}
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "rgba(255, 255, 255, 0.8)",
                        border: "none",
                        borderRadius: "50%",
                        width: "36px",
                        height: "36px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--text-color)",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        zIndex: 5
                      }}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                      }}
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "rgba(255, 255, 255, 0.8)",
                        border: "none",
                        borderRadius: "50%",
                        width: "36px",
                        height: "36px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--text-color)",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                        zIndex: 5
                      }}
                    >
                      <ChevronRight size={20} />
                    </button>

                    {/* Indicators */}
                    <div style={{
                      position: "absolute",
                      bottom: "16px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      gap: "8px",
                      zIndex: 5
                    }}>
                      {images.map((_, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => setCurrentImageIndex(idx)}
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: idx === currentImageIndex ? "var(--accent-color)" : "rgba(255, 255, 255, 0.5)",
                            cursor: "pointer",
                            transition: "background 0.2s"
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div style={{ 
                height: "100%", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                backgroundColor: "#e8e5df",
                color: "var(--text-secondary)",
                padding: "20px",
                textAlign: "center"
              }}>
                <Sparkles size={40} style={{ opacity: 0.3, marginBottom: "10px" }} />
                <p>Loading sanctuary views...</p>
              </div>
            )}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid-3" style={{ marginBottom: "50px" }}>
          {/* Card 1: Housewarming */}
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="card-icon-container" style={{ width: "fit-content" }}>
              <Sparkles size={24} />
            </div>
            <h3 className="card-title" style={{ margin: 0 }}>Housewarming</h3>
            <p className="card-text" style={{ fontWeight: "700", color: "var(--text-color)", margin: 0 }}>
              {generic?.eventDate ? formatDate(generic.eventDate) : "Saturday, October 24th"}
            </p>
            <p className="card-text" style={{ margin: 0 }}>
              {generic?.eventDate ? formatYear(generic.eventDate) : "11:00 AM onwards"}
            </p>
          </div>

          {/* Card 2: The Estate */}
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="card-icon-container" style={{ width: "fit-content" }}>
              <Map size={24} />
            </div>
            <h3 className="card-title" style={{ margin: 0 }}>The Estate</h3>
            <p className="card-text" style={{ fontWeight: "700", color: "var(--text-color)", margin: 0 }}>
              {generic?.plotSize || "8,000 sq ft plot"}
            </p>
            <p className="card-text" style={{ margin: 0 }}>
              {generic?.mainEntrance || "South-facing entrance"}
            </p>
          </div>

          {/* Card 3: The Aesthetic */}
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="card-icon-container" style={{ width: "fit-content" }}>
              <Info size={24} />
            </div>
            <h3 className="card-title" style={{ margin: 0 }}>The Aesthetic</h3>
            <p className="card-text" style={{ fontWeight: "700", color: "var(--text-color)", margin: 0 }}>
              {generic?.livingRoomTheme || "Warm Mediterranean"}
            </p>
            <p className="card-text" style={{ margin: 0 }}>
              Terracotta & Cream palette
            </p>
          </div>
        </div>

        {/* Detailed General Information Section */}
        {generic && (
          <div className="card" style={{ 
            padding: "30px", 
            marginBottom: "60px",
            borderLeft: "4px solid var(--accent-color)"
          }}>
            <h3 className="font-serif" style={{ fontSize: "1.6rem", marginBottom: "20px", color: "var(--text-color)", display: "flex", alignItems: "center", gap: "10px" }}>
              <Layers size={22} style={{ color: "var(--accent-color)" }} />
              Property Specifications & Access
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "30px" }}>
              <div>
                <h4 style={{ fontWeight: "600", fontSize: "1rem", color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Floor Layout & Architecture
                </h4>
                <p style={{ lineHeight: "1.6", color: "var(--text-color)", margin: 0 }}>
                  {generic.floorLayoutDescription || "An open, airy Mediterranean structure designed for seamless indoor-outdoor living."}
                </p>
              </div>

              <div>
                <h4 style={{ fontWeight: "600", fontSize: "1rem", color: "var(--text-secondary)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Common Areas
                </h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {generic.commonRooms && generic.commonRooms.map((room, idx) => (
                    <span 
                      key={idx} 
                      className="badge" 
                      style={{ 
                        backgroundColor: "rgba(180, 140, 100, 0.1)", 
                        color: "var(--text-color)",
                        padding: "6px 12px",
                        fontSize: "0.85rem",
                        borderRadius: "8px",
                        fontWeight: "600"
                      }}
                    >
                      <HomeIcon size={12} style={{ marginRight: "4px", display: "inline", verticalAlign: "middle" }} />
                      {room}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      <footer style={{ marginTop: "40px" }}>
        <p className="font-serif" style={{ fontStyle: "italic", fontSize: "1.1rem", marginBottom: "8px" }}>
          {generic?.villaName || "Serene Palms"}
        </p>
        <p style={{ fontSize: "0.85rem", opacity: 0.8 }}>A digital concierge experience.</p>
      </footer>
    </div>
  );
}

export default Home;
