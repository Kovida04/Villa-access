import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVilla, requestAccess, getAnnouncements, getMyVendorContacts, updateVendorOutcome } from "../services/api";
import { Sparkles, Phone, Mail, CheckCircle2, XCircle, Info, ShieldAlert, Clock, ArrowRight } from "lucide-react";

function Dashboard() {
  const [data, setData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [myContacts, setMyContacts] = useState([]);
  const [requestSent, setRequestSent] = useState(false);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const userName = localStorage.getItem("name") || "User";

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }
    fetchData();
    fetchAnnouncements();
    fetchMyContacts();
  }, [userId]);

  const fetchData = () => {
    getVilla(userId).then(res => setData(res.data)).catch(console.error);
  };

  const fetchAnnouncements = () => {
    getAnnouncements().then(res => setAnnouncements(res.data)).catch(console.error);
  };

  const fetchMyContacts = () => {
    getMyVendorContacts(userId).then(res => setMyContacts(res.data)).catch(console.error);
  };

  const handleRequestAccess = async () => {
    try {
      await requestAccess({ userId }, userId);
      setRequestSent(true);
      alert("Access request sent successfully! Awaiting owner review.");
      fetchData();
    } catch (err) {
      alert("Error sending access request");
    }
  };

  const handleOutcome = async (reqId, vendorId, outcome) => {
    try {
      await updateVendorOutcome({ requestId: reqId, vendorId, outcome });
      alert(`Contract marked as ${outcome}!`);
      fetchMyContacts(); // Refresh
    } catch (e) {
      alert("Error updating contract outcome");
    }
  };

  if (!data) {
    return (
      <div className="page-container">
        <div style={{ textAlign: "center", padding: "100px", color: "var(--text-secondary)" }}>
          Loading Dashboard...
        </div>
      </div>
    );
  }

  const generic = data.generic;
  const premium = data.premium;
  const sensitive = data.sensitive;

  return (
    <div className="page-container">
      <div className="content-wrapper">
        
        {/* Welcome Banner */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "12px", background: "linear-gradient(135deg, #fdfbf7 0%, #f7f1e5 100%)", borderLeft: "6px solid var(--accent-color)", padding: "32px", marginBottom: "40px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "4px" }}>Welcome, {userName}!</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Explore the digital concierge for <strong>{generic?.villaName || "Serene Palms"}</strong>.
          </p>
          <div style={{ marginTop: "12px" }}>
            <button className="btn-primary" onClick={() => navigate("/villa")}>
              View Villa Details
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Announcements */}
        {announcements.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "20px", color: "var(--accent-color)" }}>
              Latest Announcements
            </h2>
            <div style={{ display: "grid", gap: "16px" }}>
              {announcements.map((a) => (
                <div key={a._id} className="card" style={{ borderLeft: "4px solid var(--accent-color)", padding: "20px 24px" }}>
                  <h3 className="font-serif" style={{ fontSize: "1.3rem", marginBottom: "4px" }}>{a.title}</h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "12px" }}>
                    {new Date(a.createdAt).toLocaleString()}
                  </p>
                  <p style={{ color: "var(--text-color)", fontSize: "1rem", lineHeight: "1.6" }}>{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Approved Vendor Contacts */}
        {myContacts.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "20px", color: "var(--secondary-color)" }}>
              My Approved Vendor Contacts
            </h2>
            <div style={{ display: "grid", gap: "16px" }}>
              {myContacts.map((c) => (
                <div key={c.request_id} className="card" style={{ padding: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
                  <div>
                    <h3 className="font-serif" style={{ fontSize: "1.3rem", marginBottom: "8px" }}>
                      {c.name}
                      <span className="badge" style={{ marginLeft: "8px", backgroundColor: "rgba(124, 163, 124, 0.15)", color: "#4a704a" }}>
                        {c.category}
                      </span>
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.95rem" }}>
                        <Phone size={14} style={{ color: "var(--secondary-color)" }} />
                        <span>{c.phone}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.95rem" }}>
                        <Mail size={14} style={{ color: "var(--secondary-color)" }} />
                        <span>{c.email}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {c.outcome === 'none' ? (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          className="btn-primary"
                          style={{ backgroundColor: "var(--secondary-color)", borderColor: "var(--secondary-color)", padding: "8px 16px" }}
                          onClick={() => handleOutcome(c.request_id, c.vendor_id, 'successful')}
                        >
                          <CheckCircle2 size={14} />
                          Secure Contract
                        </button>
                        <button
                          className="btn-secondary"
                          style={{ color: "var(--destructive)", borderColor: "var(--card-border)", padding: "8px 16px" }}
                          onClick={() => handleOutcome(c.request_id, c.vendor_id, 'unsuccessful')}
                        >
                          <XCircle size={14} />
                          Failed
                        </button>
                      </div>
                    ) : (
                      <span className="badge" style={{
                        padding: "8px 16px",
                        backgroundColor: c.outcome === 'successful' ? "rgba(124, 163, 124, 0.15)" : "rgba(192, 88, 80, 0.12)",
                        color: c.outcome === 'successful' ? "#4a704a" : "#a04038",
                        fontWeight: "700"
                      }}>
                        Status: Contract {c.outcome === 'successful' ? 'Secured' : 'Failed'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sensitive Information Access Panel */}
        <div style={{ marginTop: "40px" }}>
          <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "20px" }}>
            Access & Security Status
          </h2>
          {sensitive ? (
            <div className="card" style={{ borderLeft: "4px solid var(--secondary-color)" }}>
              <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--secondary-color)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <CheckCircle2 size={20} />
                Elevated Access Approved
              </h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: "16px" }}>
                You have permission to view sensitive layouts, cost sheets, and safety dimensions.
              </p>
              <button className="btn-primary" onClick={() => navigate("/villa")}>
                Go to Villa Info Tab
              </button>
            </div>
          ) : (
            <div className="card" style={{ borderLeft: "4px solid var(--destructive)" }}>
              <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--destructive)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldAlert size={20} />
                Sensitive Access Restricted
              </h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
                You need owner approval to view structural plans, interior cost sheets, and security device configurations.
              </p>
              
              {requestSent || data.isApproved === 'pending' ? (
                <span className="badge badge-pending" style={{ padding: "10px 20px", borderRadius: "20px" }}>
                  <Clock size={16} style={{ marginRight: "6px" }} /> Request Awaiting Owner Review
                </span>
              ) : (
                <button className="btn-primary" onClick={handleRequestAccess}>
                  Request Sensitive Access
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
