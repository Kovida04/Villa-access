import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVilla, requestAccess } from "../services/api";
import { Lock, FileText, LayoutGrid, Eye, Download, ShieldAlert, CheckCircle2 } from "lucide-react";

function VillaInfo() {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestSent, setRequestSent] = useState(false);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("role");
  const isLoggedIn = !!userId;

  useEffect(() => {
    fetchVillaData();
  }, [userId]);

  const fetchVillaData = () => {
    setLoading(true);
    getVilla(userId)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error("Error fetching villa info:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleRequestAccess = async () => {
    try {
      await requestAccess({ userId }, userId);
      setRequestSent(true);
      alert("Access request sent successfully! Awaiting owner review.");
    } catch (err) {
      alert("Error sending access request: " + (err.response?.data?.error || err.message));
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ textAlign: "center", padding: "100px", color: "var(--text-secondary)" }}>
          Loading Villa Details...
        </div>
      </div>
    );
  }

  const generic = data?.generic;
  const premium = data?.premium;
  const sensitive = data?.sensitive;

  // Role checks for tabs
  const hasPremiumAccess = isLoggedIn && !!premium;
  const hasSensitiveAccess = isLoggedIn && !!sensitive;
  const hasConfidentialAccess = isLoggedIn && (role === "admin" || role === "family");

  return (
    <div className="page-container">
      <div className="content-wrapper">
        
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "12px" }}>Villa Information</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Welcome to {generic?.villaName || "Serene Palms"}. Explore the details of our new home.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="tabs">
          <div className="tabs-list">
            <button
              className={`tabs-trigger ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`tabs-trigger ${activeTab === "premium" ? "active" : ""}`}
              onClick={() => setActiveTab("premium")}
            >
              {!hasPremiumAccess && <Lock size={14} style={{ opacity: 0.7 }} />}
              Premium
            </button>
            <button
              className={`tabs-trigger ${activeTab === "sensitive" ? "active" : ""}`}
              onClick={() => setActiveTab("sensitive")}
            >
              {!hasSensitiveAccess && <Lock size={14} style={{ opacity: 0.7 }} />}
              Sensitive
            </button>
            <button
              className={`tabs-trigger ${activeTab === "confidential" ? "active" : ""}`}
              onClick={() => setActiveTab("confidential")}
            >
              {!hasConfidentialAccess && <Lock size={14} style={{ opacity: 0.7 }} />}
              Confidential
            </button>
          </div>

          {/* Tab Content: Overview */}
          {activeTab === "overview" && (
            <div className="grid-2" style={{ animation: "modalEnter 0.3s ease" }}>
              <div className="card">
                <h3 className="font-serif" style={{ fontSize: "1.5rem", borderBottom: "1px solid var(--card-border)", paddingBottom: "12px", marginBottom: "20px" }}>
                  Property Details
                </h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div>
                    <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>
                      Plot Size
                    </span>
                    <span style={{ fontSize: "1.1rem", fontWeight: "600" }}>{generic?.plotSize || "8,000 sq ft"}</span>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>
                      Main Entrance
                    </span>
                    <span style={{ fontSize: "1.1rem", fontWeight: "600" }}>{generic?.mainEntrance || "South Entrance"}</span>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>
                      Common Rooms
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "4px" }}>
                      {generic?.commonRooms ? (
                        generic.commonRooms.map((room) => (
                          <span key={room} className="badge" style={{ backgroundColor: "rgba(227, 218, 201, 0.3)", color: "var(--text-color)" }}>
                            {room}
                          </span>
                        ))
                      ) : (
                        ["Hall", "Dining", "Kitchen", "Living", "Garden"].map((room) => (
                          <span key={room} className="badge" style={{ backgroundColor: "rgba(227, 218, 201, 0.3)", color: "var(--text-color)" }}>
                            {room}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>
                      Living Room Theme
                    </span>
                    <span style={{ fontSize: "1.1rem", fontWeight: "600" }}>{generic?.livingRoomTheme || "Warm Terracotta & Cream"}</span>
                  </div>
                </div>
              </div>

              <div className="quote-box">
                <p className="quote-text">
                  "Our vision was to create a sanctuary that feels both deeply rooted in nature and quietly elegant."
                </p>
                <p className="quote-author">— The Hosts</p>
              </div>
            </div>
          )}

          {/* Tab Content: Premium */}
          {activeTab === "premium" && (
            <div style={{ animation: "modalEnter 0.3s ease" }}>
              {hasPremiumAccess ? (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                  <h3 className="font-serif" style={{ fontSize: "1.6rem", marginBottom: "24px", color: "var(--accent-color)" }}>
                    Design & Materials
                  </h3>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Concept & Style</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{premium?.interiorConcept || "Mediterranean Warm Contemporary"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Wall Paint</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{premium?.paintBrand || "Asian Paints 'Antique Ivory'"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Flooring</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{premium?.flooring || "Italian Marble / Terracotta Inlays"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Furniture Style</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{premium?.furniture || "Bespoke Handcrafted Teak"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px", gridColumn: "span 2" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "12px" }}>Structural Accents</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <p><strong>Ceiling Design:</strong> {premium?.ceilingDesign || "False Ceiling with Recessed Warm LED Profile"}</p>
                        <p><strong>Lighting Theme:</strong> {premium?.lightingTheme || "Warm 3000K Lighting Design"}</p>
                        <p><strong>Balcony Garden:</strong> {premium?.balconyDesign || "Vertical garden & terrace planters"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="restricted-placeholder">
                  <div className="card-icon-container" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                    <Lock size={28} />
                  </div>
                  <h3>Premium Details Restricted</h3>
                  <p>Please sign in to view interior design concepts, paint codes, and flooring specifications.</p>
                  <button className="btn-primary" onClick={() => navigate("/login")}>
                    Sign In to View
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab Content: Sensitive */}
          {activeTab === "sensitive" && (
            <div style={{ animation: "modalEnter 0.3s ease" }}>
              {hasSensitiveAccess ? (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                  <h3 className="font-serif" style={{ fontSize: "1.6rem", marginBottom: "24px", color: "var(--accent-color)" }}>
                    Technical & Cost Specifications
                  </h3>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Room Dimensions</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{sensitive?.roomDimensions || "Master: 15x20, Guest: 12x15"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Interior Cost</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600" }}>{sensitive?.interiorCost || "₹1.2 Cr (Asian Paints Premium Contract)"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Smart Home Devices</h4>
                      <p style={{ fontSize: "1rem", fontWeight: "600" }}>{sensitive?.smartHomeDevices || "Control4 automation, smart switches"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Security Features</h4>
                      <p style={{ fontSize: "1rem", fontWeight: "600" }}>{sensitive?.securityLocations || "CCTV at key entry points, digital keypad entry"}</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px", gridColumn: "span 2" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Private Contact & Storage Details</h4>
                      <p style={{ marginBottom: "6px" }}><strong>Owner Contact:</strong> {sensitive?.ownerContact || "John Doe (+91 98765 43210)"}</p>
                      <p style={{ marginBottom: "6px" }}><strong>HVAC & Storage:</strong> {sensitive?.privateStorage || "4-zone VRF AC panels; Basement storage space"}</p>
                      <p><strong>Vendors:</strong> {sensitive?.vendorDetails || "ABC Interiors, XYZ Electricals"}</p>
                    </div>
                  </div>
                </div>
              ) : !isLoggedIn ? (
                <div className="restricted-placeholder">
                  <div className="card-icon-container" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                    <Lock size={28} />
                  </div>
                  <h3>Sensitive Details Restricted</h3>
                  <p>Please sign in to request access to floor dimensions, interior costs, and safety plans.</p>
                  <button className="btn-primary" onClick={() => navigate("/login")}>
                    Sign In to Request
                  </button>
                </div>
              ) : (
                <div className="restricted-placeholder">
                  <div className="card-icon-container" style={{ backgroundColor: "rgba(192, 88, 80, 0.1)", color: "var(--destructive)" }}>
                    <ShieldAlert size={28} />
                  </div>
                  <h3>Access Request Required</h3>
                  <p>This information contains restricted blueprints and cost sheets. Please request access from the owner.</p>
                  
                  {requestSent ? (
                    <span className="badge badge-pending" style={{ padding: "10px 20px", borderRadius: "20px" }}>
                      <Clock size={16} style={{ marginRight: "6px" }} /> Request Awaiting Review
                    </span>
                  ) : (
                    <button className="btn-primary" onClick={handleRequestAccess}>
                      Request Access
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Content: Confidential */}
          {activeTab === "confidential" && (
            <div style={{ animation: "modalEnter 0.3s ease" }}>
              {hasConfidentialAccess ? (
                <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
                  <h3 className="font-serif" style={{ fontSize: "1.6rem", marginBottom: "24px", color: "var(--destructive)" }}>
                    Security Control Panel
                  </h3>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "30px" }}>
                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Safe Location</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--destructive)" }}>Behind master bedroom wardrobe panel</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>CCTV DVR Location</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: "600", color: "var(--destructive)" }}>Main server rack in study loft</p>
                    </div>

                    <div style={{ padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px", gridColumn: "span 2" }}>
                      <h4 style={{ fontWeight: "700", fontSize: "0.95rem", color: "var(--text-secondary)", marginBottom: "8px" }}>Emergency Override</h4>
                      <p style={{ fontSize: "1rem", fontWeight: "600" }}>Keypad panel inside ground floor pantry closet. Code: 4892#</p>
                    </div>
                  </div>

                  <div style={{ borderTop: "1px solid var(--card-border)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
                    <div>
                      <h4 style={{ fontWeight: "700", fontSize: "1.1rem", marginBottom: "4px" }}>System Archives</h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Download full CAD plans and security manuals (ZIP, 48MB)</p>
                    </div>
                    <button className="btn-primary" style={{ backgroundColor: "var(--destructive)", borderColor: "var(--destructive)" }} onClick={() => alert("Downloading archives...")}>
                      <Download size={16} />
                      Download Archive
                    </button>
                  </div>
                </div>
              ) : !isLoggedIn ? (
                <div className="restricted-placeholder">
                  <div className="card-icon-container" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                    <Lock size={28} />
                  </div>
                  <h3>Confidential Details Restricted</h3>
                  <p>Please sign in to view confidential security controls and override panels.</p>
                  <button className="btn-primary" onClick={() => navigate("/login")}>
                    Sign In to View
                  </button>
                </div>
              ) : (
                <div className="restricted-placeholder">
                  <div className="card-icon-container" style={{ backgroundColor: "rgba(192, 88, 80, 0.1)", color: "var(--destructive)" }}>
                    <ShieldAlert size={28} />
                  </div>
                  <h3>Access Denied</h3>
                  <p>Restricted to family members and hosts only. Elevated credentials required.</p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default VillaInfo;
