import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  getVilla, requestAccess, getAnnouncements, getMyVendorContacts, 
  updateVendorOutcome, getVendorsList, requestVendorContact,
  createAnnouncement, deleteAnnouncement
} from "../services/api";
import { 
  Sparkles, Phone, Mail, CheckCircle2, XCircle, Info, ShieldAlert, 
  Clock, ArrowRight, Menu, X, LogOut, Home, Map, BookOpen, Users, 
  Shield, Search, ChevronDown, ChevronUp, Lock, Calendar, LayoutDashboard, Download,
  ChevronLeft, ChevronRight
} from "lucide-react";

// Local FAQ list
const faqs = [
  {
    question: "What is the living room theme?",
    answer: "Warm Mediterranean Contemporary with terracotta accents and cream walls",
  },
  {
    question: "What paint is used in the hall?",
    answer: 'Asian Paints "Antique Ivory" shade #F5E6C8',
  },
  {
    question: "What flooring is used throughout?",
    answer: "Italian marble on ground floor, warm teak on first floor",
  },
  {
    question: "Who designed the interiors?",
    answer: "Casa Interiors, Bangalore (Premium access required for details)",
    restricted: true,
  },
  {
    question: "What is the false ceiling material?",
    answer: "Gypsum with recessed warm-white LED coves",
  },
  {
    question: "How many rooms does the villa have?",
    answer: "4 bedrooms, living, dining, kitchen, study, 2 balconies",
  },
  {
    question: "Is there a garden?",
    answer: "Yes, a 1200 sq ft landscaped garden by GreenThumb",
  },
  {
    question: "What smart home features are installed?",
    answer: "Voice-controlled lights, AC, and security (details need approval)",
    restricted: true,
  },
  {
    question: "What is the kitchen style?",
    answer: "Modular kitchen in warm walnut finish with quartz countertop",
  },
  {
    question: "What are the balcony dimensions?",
    answer: "Sensitive information, request access to view",
    restricted: true,
  },
  {
    question: "What is the furniture style?",
    answer: "Bespoke handcrafted teak with warm fabric upholstery",
  },
  {
    question: "Is there a home theater?",
    answer: "Yes, in the first-floor lounge",
  },
  {
    question: "What color is the master bedroom?",
    answer: "Confidential, family access only",
    restricted: true,
  },
  {
    question: "What lighting theme is used?",
    answer: "Warm 3000K LEDs throughout, layered with accent lighting",
  },
  {
    question: "What is the plot size?",
    answer: "8000 sq ft (ground footprint: 3200 sq ft)",
  },
];

function Dashboard() {
  const [data, setData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [myContacts, setMyContacts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [sensitiveRequestSent, setSensitiveRequestSent] = useState(false);
  const [confidentialRequestSent, setConfidentialRequestSent] = useState(false);
  const [activeTab, setActiveTab] = useState("welcome");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sub-tabs for Villa Info component inside tab
  const [villaActiveTab, setVillaActiveTab] = useState("overview");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Image slideshow indices for the Welcome tab
  const [genImgIndex, setGenImgIndex] = useState(0);
  const [premImgIndex, setPremImgIndex] = useState(0);
  const [sensImgIndex, setSensImgIndex] = useState(0);
  const [confImgIndex, setConfImgIndex] = useState(0);

  // FAQ search state
  const [search, setSearch] = useState("");
  const [openItems, setOpenItems] = useState({});

  // Vendor category filter
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Announcements Posting Form state (for family members)
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
  const userName = localStorage.getItem("name") || "User";
  const role = localStorage.getItem("role") || "guest";

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }
    fetchData();
    fetchAnnouncements();
    fetchMyContacts();
    fetchVendors();
  }, [userId]);

  const fetchData = () => {
    setLoading(true);
    getVilla(userId)
      .then(res => {
        setData(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const fetchAnnouncements = () => {
    getAnnouncements().then(res => setAnnouncements(res.data)).catch(console.error);
  };

  const fetchMyContacts = () => {
    getMyVendorContacts(userId).then(res => setMyContacts(res.data)).catch(console.error);
  };

  const fetchVendors = async () => {
    try {
      const res = await getVendorsList();
      setVendors(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestAccess = async (type = "sensitive") => {
    try {
      await requestAccess({ userId, type }, userId);
      if (type === "sensitive") {
        setSensitiveRequestSent(true);
      } else {
        setConfidentialRequestSent(true);
      }
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} access request sent successfully! Awaiting owner review.`);
      fetchData();
    } catch (err) {
      alert("Error sending access request: " + (err.response?.data?.error || err.message));
    }
  };

  const handleOutcome = async (reqId, vendorId, outcome) => {
    try {
      await updateVendorOutcome({ requestId: reqId, vendorId, outcome });
      alert(`Contract marked as ${outcome}!`);
      fetchMyContacts();
    } catch (e) {
      alert("Error updating contract outcome");
    }
  };

  const handleRequestContact = async (vendorId) => {
    try {
      await requestVendorContact(vendorId);
      alert("Contact request sent successfully! Awaiting owner review.");
      fetchMyContacts();
    } catch (err) {
      alert("Error sending contact request: " + (err.response?.data?.error || err.message));
    }
  };

  const toggleFAQItem = (index) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const getContactStatus = (vendorId) => {
    const contact = myContacts.find((c) => c.vendor_id === vendorId);
    if (!contact) return null;
    return contact.status;
  };

  const getContactInfo = (vendorId) => {
    return myContacts.find((c) => c.vendor_id === vendorId);
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    try {
      await createAnnouncement({ title: newTitle, content: newContent });
      setNewTitle("");
      setNewContent("");
      fetchAnnouncements();
      alert("Announcement posted successfully!");
    } catch (err) {
      alert("Error posting announcement");
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await deleteAnnouncement(id);
      fetchAnnouncements();
    } catch (err) {
      alert("Error deleting announcement");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    alert("You have signed out.");
    window.location.href = "/";
  };

  if (loading || !data) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#fbfaf7", justifyContent: "center", alignItems: "center" }}>
        <div style={{ textAlign: "center", color: "var(--text-secondary)" }}>
          <Clock size={36} style={{ animation: "spin 2s linear infinite", marginBottom: "16px", color: "var(--accent-color)" }} />
          <p className="font-serif" style={{ fontSize: "1.2rem" }}>Loading Serene Palms Concierge...</p>
        </div>
      </div>
    );
  }

  const generic = data.generic;
  const premium = data.premium;
  const sensitive = data.sensitive;
  const confidential = data.confidential;

  const hasPremiumAccess = !!premium;
  const hasSensitiveAccess = !!sensitive;
  const hasConfidentialAccess = !!confidential;

  // Categories list for vendors
  const categories = ["All", ...new Set(vendors.map((v) => v.category))];
  const filteredVendors = categoryFilter === "All"
    ? vendors
    : vendors.filter((v) => v.category === categoryFilter);

  // FAQs filtering
  const filteredFAQs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#fbfaf7" }}>
      
      {/* Left Sidebar Menu */}
      <div className={`sidebar ${sidebarOpen ? "open" : ""}`} style={{
        backgroundColor: "#ffffff",
        borderRight: "1px solid var(--card-border)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "24px 14px",
        position: "fixed",
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 100,
        transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s ease"
      }}>
        <div>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px", borderBottom: "1px solid #f1eeea", paddingBottom: "16px", overflow: "hidden" }}>
            <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
              <Menu size={20} style={{ color: "var(--accent-color)" }} />
            </div>
            <div className="sidebar-label" style={{ margin: 0 }}>
              <h2 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--text-color)", margin: 0, lineHeight: "1.2" }}>User Portal</h2>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.7rem", display: "block", marginTop: "2px" }}>
                {generic?.villaName || "Serene Palms"}
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button 
              className={`tabs-trigger ${activeTab === "welcome" ? "active" : ""}`} 
              onClick={() => { setActiveTab("welcome"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Home size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Welcome View</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "dashboard" ? "active" : ""}`} 
              onClick={() => { setActiveTab("dashboard"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <LayoutDashboard size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>My Dashboard</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "villa" ? "active" : ""}`} 
              onClick={() => { setActiveTab("villa"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Info size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Villa Info</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "layout" ? "active" : ""}`} 
              onClick={() => { setActiveTab("layout"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Map size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Floor Layout</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "faq" ? "active" : ""}`} 
              onClick={() => { setActiveTab("faq"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <BookOpen size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Interior FAQ</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "vendors" ? "active" : ""}`} 
              onClick={() => { setActiveTab("vendors"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Users size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Vendors</span>
            </button>
          </div>
        </div>

        {/* Footer profile & logout */}
        <div style={{ borderTop: "1px solid #f1eeea", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ minWidth: "36px", height: "36px", borderRadius: "50%", backgroundColor: "var(--secondary-color)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
              {userName[0]?.toUpperCase()}
            </div>
            <div className="sidebar-label">
              <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-color)", margin: 0 }}>{userName}</p>
              <span className="badge" style={{ fontSize: "0.65rem", padding: "1px 5px", marginTop: "2px", display: "inline-block", backgroundColor: "rgba(124, 163, 124, 0.15)", color: "#4a704a" }}>
                {role}
              </span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary" style={{ width: "100%", padding: "8px", borderRadius: "10px", fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
            <div style={{ minWidth: "14px", display: "flex", justifyContent: "center" }}>
              <LogOut size={14} />
            </div>
            <span className="sidebar-label" style={{ marginLeft: "4px" }}>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, marginLeft: "72px", padding: "40px", minHeight: "100vh", width: "calc(100% - 72px)" }} className="main-content-panel">
        
        {/* Mobile Header */}
        <div className="mobile-header" style={{ display: "none", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 className="font-serif" style={{ fontSize: "1.3rem", margin: 0 }}>{generic?.villaName || "Serene Palms"}</h2>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: "none", cursor: "pointer", padding: "5px" }}>
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* 1. Welcome View Tab */}
        {activeTab === "welcome" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "40px", animation: "modalEnter 0.3s ease" }}>
            
            {/* General Info (Plot events, main themes) */}
            <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", background: "linear-gradient(135deg, #fdfbf7 0%, #f7f1e5 100%)", borderLeft: "6px solid var(--accent-color)", padding: "32px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
                <span className="badge" style={{ alignSelf: "flex-start", backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>General Concierge</span>
                <h1 className="font-serif" style={{ fontSize: "2.4rem", marginBottom: "4px", color: "var(--text-color)" }}>Welcome, {userName}!</h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", lineHeight: "1.6" }}>
                  {generic?.welcomeMessage || "A sanctuary of light, warmth, and quiet elegance."}
                </p>
                
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px", marginTop: "16px" }}>
                  <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)" }}>Main Entrance</span>
                    <p style={{ fontSize: "1rem", fontWeight: "600", margin: "4px 0 0 0" }}>{generic?.mainEntrance || "South Entrance"}</p>
                  </div>
                  <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)" }}>Living Room Theme</span>
                    <p style={{ fontSize: "1rem", fontWeight: "600", margin: "4px 0 0 0" }}>{generic?.livingRoomTheme || "Mediterranean Warm"}</p>
                  </div>
                  <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)" }}>Plot Size</span>
                    <p style={{ fontSize: "1rem", fontWeight: "600", margin: "4px 0 0 0" }}>{generic?.plotSize || "8,000 sq ft"}</p>
                  </div>
                  <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)" }}>Common Rooms</span>
                    <p style={{ fontSize: "0.9rem", fontWeight: "600", margin: "4px 0 0 0" }}>{(generic?.commonRooms || []).join(", ")}</p>
                  </div>
                </div>
              </div>

              {/* Slider Column */}
              <div style={{ height: "350px", borderRadius: "16px", overflow: "hidden", position: "relative", border: "1px solid var(--card-border)", boxShadow: "0 8px 20px rgba(0,0,0,0.05)" }}>
                {generic?.images && generic.images.length > 0 ? (
                  <div style={{ width: "100%", height: "100%", position: "relative" }}>
                    <img 
                      src={generic.images[genImgIndex]} 
                      alt="General Villa View" 
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                    />
                    {generic.images.length > 1 && (
                      <>
                        <button 
                          onClick={() => setGenImgIndex(prev => (prev === 0 ? generic.images.length - 1 : prev - 1))}
                          style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button 
                          onClick={() => setGenImgIndex(prev => (prev === generic.images.length - 1 ? 0 : prev + 1))}
                          style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                        >
                          <ChevronRight size={20} />
                        </button>
                        <div style={{ position: "absolute", bottom: "14px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px", backgroundColor: "rgba(0,0,0,0.3)", padding: "4px 8px", borderRadius: "10px" }}>
                          {generic.images.map((_, idx) => (
                            <span key={idx} style={{ width: "8px", height: "8px", borderRadius: "50%", background: idx === genImgIndex ? "#ffffff" : "rgba(255,255,255,0.5)" }} />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", background: "#eae6df" }}>No image available</div>
                )}
              </div>
            </div>

            {/* Premium Info Section (If User Has Permission) */}
            {hasPremiumAccess && (
              <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", padding: "32px", borderLeft: "6px solid var(--secondary-color)", animation: "modalEnter 0.4s ease" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
                  <span className="badge badge-verified" style={{ alignSelf: "flex-start" }}>Premium Access Unlocked</span>
                  <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--text-color)", margin: "0" }}>Interior Design & Accents</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5" }}>Exclusive design, palette details, lighting architectures, and premium material options.</p>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px", marginTop: "12px" }}>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Concept Style</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.interiorConcept || "Mediterranean Contemporary"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Paint & Shade</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.paintBrand || "Asian Paints 'Antique Ivory'"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Flooring</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.flooring || "Italian Marble"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Furniture</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.furniture || "Bespoke Teak"}</p>
                    </div>
                  </div>
                </div>

                {/* Premium Slideshow */}
                <div style={{ height: "350px", borderRadius: "16px", overflow: "hidden", position: "relative", border: "1px solid var(--card-border)", boxShadow: "0 8px 20px rgba(0,0,0,0.05)" }}>
                  {premium?.images && premium.images.length > 0 ? (
                    <div style={{ width: "100%", height: "100%", position: "relative" }}>
                      <img 
                        src={premium.images[premImgIndex]} 
                        alt="Premium Interior View" 
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                      />
                      {premium.images.length > 1 && (
                        <>
                          <button 
                            onClick={() => setPremImgIndex(prev => (prev === 0 ? premium.images.length - 1 : prev - 1))}
                            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <button 
                            onClick={() => setPremImgIndex(prev => (prev === premium.images.length - 1 ? 0 : prev + 1))}
                            style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronRight size={20} />
                          </button>
                          <div style={{ position: "absolute", bottom: "14px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px", backgroundColor: "rgba(0,0,0,0.3)", padding: "4px 8px", borderRadius: "10px" }}>
                            {premium.images.map((_, idx) => (
                              <span key={idx} style={{ width: "8px", height: "8px", borderRadius: "50%", background: idx === premImgIndex ? "#ffffff" : "rgba(255,255,255,0.5)" }} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", background: "#eae6df" }}>No image available</div>
                  )}
                </div>
              </div>
            )}

            {/* Sensitive Info Section (If User Has Permission) */}
            {hasSensitiveAccess && (
              <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", padding: "32px", borderLeft: "6px solid #4a5568", animation: "modalEnter 0.5s ease" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
                  <span className="badge badge-restricted" style={{ alignSelf: "flex-start", backgroundColor: "rgba(74, 85, 104, 0.1)", color: "#4a5568", borderColor: "rgba(74, 85, 104, 0.2)" }}>Sensitive Access Unlocked</span>
                  <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--text-color)", margin: "0" }}>Technical & Financial Blueprints</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5" }}>Room dimensions, total costs, safety controls, and contractor listings.</p>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px", marginTop: "12px" }}>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Dimensions</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.roomDimensions || "Master: 15x20"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Project Cost</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.interiorCost || "₹1.2 Cr"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Smart Devices</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.smartHomeDevices || "Control4 system"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Security Rack</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.securityLocations || "Loft DVR"}</p>
                    </div>
                  </div>
                </div>

                {/* Sensitive Slideshow */}
                <div style={{ height: "350px", borderRadius: "16px", overflow: "hidden", position: "relative", border: "1px solid var(--card-border)", boxShadow: "0 8px 20px rgba(0,0,0,0.05)" }}>
                  {sensitive?.images && sensitive.images.length > 0 ? (
                    <div style={{ width: "100%", height: "100%", position: "relative" }}>
                      <img 
                        src={sensitive.images[sensImgIndex]} 
                        alt="Sensitive Blueprint View" 
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                      />
                      {sensitive.images.length > 1 && (
                        <>
                          <button 
                            onClick={() => setSensImgIndex(prev => (prev === 0 ? sensitive.images.length - 1 : prev - 1))}
                            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <button 
                            onClick={() => setSensImgIndex(prev => (prev === sensitive.images.length - 1 ? 0 : prev + 1))}
                            style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronRight size={20} />
                          </button>
                          <div style={{ position: "absolute", bottom: "14px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px", backgroundColor: "rgba(0,0,0,0.3)", padding: "4px 8px", borderRadius: "10px" }}>
                            {sensitive.images.map((_, idx) => (
                              <span key={idx} style={{ width: "8px", height: "8px", borderRadius: "50%", background: idx === sensImgIndex ? "#ffffff" : "rgba(255,255,255,0.5)" }} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", background: "#eae6df" }}>No image available</div>
                  )}
                </div>
              </div>
            )}

            {/* Confidential Info Section (If User Has Permission) */}
            {hasConfidentialAccess && (
              <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", padding: "32px", borderLeft: "6px solid var(--destructive)", animation: "modalEnter 0.6s ease" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", justifyContent: "center" }}>
                  <span className="badge badge-restricted" style={{ alignSelf: "flex-start", backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--destructive)", borderColor: "rgba(220, 38, 38, 0.2)" }}>Confidential Access Unlocked</span>
                  <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--text-color)", margin: "0" }}>Confidential Safety & Controls</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5" }}>Emergency shutdown protocols, key overrides, locker locations.</p>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px", marginTop: "12px" }}>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Safe Locker</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{confidential?.safeLocker || "Behind wardrobe"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Emergency Bypass</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{confidential?.emergencyBypass || "Pantry closet"}</p>
                    </div>
                    <div style={{ padding: "12px 16px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: "#ffffff", gridColumn: "span 2" }}>
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-secondary)" }}>Gas Supply Valve</span>
                      <p style={{ fontSize: "0.95rem", fontWeight: "600", margin: "4px 0 0 0" }}>{confidential?.gasShutoff || "Patio deck"}</p>
                    </div>
                  </div>
                </div>

                {/* Confidential Slideshow */}
                <div style={{ height: "350px", borderRadius: "16px", overflow: "hidden", position: "relative", border: "1px solid var(--card-border)", boxShadow: "0 8px 20px rgba(0,0,0,0.05)" }}>
                  {confidential?.images && confidential.images.length > 0 ? (
                    <div style={{ width: "100%", height: "100%", position: "relative" }}>
                      <img 
                        src={confidential.images[confImgIndex]} 
                        alt="Confidential Safety View" 
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                      />
                      {confidential.images.length > 1 && (
                        <>
                          <button 
                            onClick={() => setConfImgIndex(prev => (prev === 0 ? confidential.images.length - 1 : prev - 1))}
                            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronLeft size={20} />
                          </button>
                          <button 
                            onClick={() => setConfImgIndex(prev => (prev === confidential.images.length - 1 ? 0 : prev + 1))}
                            style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%", width: "36px", height: "36px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                          >
                            <ChevronRight size={20} />
                          </button>
                          <div style={{ position: "absolute", bottom: "14px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px", backgroundColor: "rgba(0,0,0,0.3)", padding: "4px 8px", borderRadius: "10px" }}>
                            {confidential.images.map((_, idx) => (
                              <span key={idx} style={{ width: "8px", height: "8px", borderRadius: "50%", background: idx === confImgIndex ? "#ffffff" : "rgba(255,255,255,0.5)" }} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", background: "#eae6df" }}>No image available</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. My Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            
            {/* Quick Summary Card */}
            <div className="card" style={{ padding: "28px" }}>
              <h2 className="font-serif" style={{ fontSize: "1.8rem", marginBottom: "8px" }}>Concierge Feed</h2>
              <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                Review active notice board postings and vendor contracts assigned to your visit.
              </p>
            </div>

            {/* Family/Admin Post Announcement Form */}
            {(role === "family" || role === "admin") && (
              <div className="card" style={{ padding: "24px", borderLeft: "4px solid var(--accent-color)" }}>
                <h3 className="font-serif" style={{ fontSize: "1.3rem", marginBottom: "16px" }}>Post a New Announcement</h3>
                <form onSubmit={handlePostAnnouncement}>
                  <div className="form-group" style={{ marginBottom: "12px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: "600", marginBottom: "4px", display: "block" }}>Title</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Title of notice..." 
                      value={newTitle} 
                      onChange={e => setNewTitle(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: "16px" }}>
                    <label style={{ fontSize: "0.85rem", fontWeight: "600", marginBottom: "4px", display: "block" }}>Content</label>
                    <textarea 
                      className="form-control" 
                      placeholder="Announcement details..." 
                      value={newContent} 
                      onChange={e => setNewContent(e.target.value)} 
                      required 
                      style={{ height: "80px", resize: "vertical" }} 
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ fontSize: "0.85rem", padding: "8px 16px" }}>
                    Post Announcement
                  </button>
                </form>
              </div>
            )}

            {/* Announcements */}
            {announcements.length > 0 ? (
              <div>
                <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px", color: "var(--accent-color)" }}>Latest Notices</h3>
                <div style={{ display: "grid", gap: "16px" }}>
                  {announcements.map((a) => (
                    <div key={a._id} className="card" style={{ borderLeft: "4px solid var(--accent-color)", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <h4 className="font-serif" style={{ fontSize: "1.2rem", marginBottom: "2px" }}>{a.title}</h4>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "block", marginBottom: "8px" }}>
                          {new Date(a.createdAt).toLocaleString()}
                        </span>
                        <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: "1.5" }}>{a.content}</p>
                      </div>
                      {(role === "family" || role === "admin") && (
                        <button 
                          className="btn-secondary" 
                          onClick={() => handleDeleteAnnouncement(a._id)}
                          style={{ color: "var(--destructive)", padding: "4px 8px", fontSize: "0.75rem", marginLeft: "12px", display: "flex", alignItems: "center", gap: "4px" }}
                        >
                          <XCircle size={12} /> Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ color: "var(--text-secondary)" }}>No active announcements.</p>
            )}

            {/* My Approved Vendor Contacts */}
            {myContacts.length > 0 && (
              <div>
                <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px", color: "var(--secondary-color)" }}>Approved Vendor Contacts</h3>
                <div style={{ display: "grid", gap: "16px" }}>
                  {myContacts.map((c) => (
                    <div key={c.request_id} className="card" style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
                      <div>
                        <h4 className="font-serif" style={{ fontSize: "1.2rem", margin: "0 0 6px 0" }}>
                          {c.name}
                          <span className="badge" style={{ marginLeft: "8px", backgroundColor: "rgba(124, 163, 124, 0.15)", color: "#4a704a" }}>
                            {c.category}
                          </span>
                        </h4>
                        <div style={{ display: "flex", gap: "16px", fontSize: "0.9rem" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Phone size={12} /> {c.phone}</span>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Mail size={12} /> {c.email}</span>
                        </div>
                      </div>

                      <div>
                        {c.outcome === 'none' ? (
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              className="btn-primary"
                              style={{ backgroundColor: "var(--secondary-color)", borderColor: "var(--secondary-color)", padding: "6px 12px", fontSize: "0.8rem" }}
                              onClick={() => handleOutcome(c.request_id, c.vendor_id, 'successful')}
                            >
                              Secure Contract
                            </button>
                            <button
                              className="btn-secondary"
                              style={{ color: "var(--destructive)", borderColor: "var(--card-border)", padding: "6px 12px", fontSize: "0.8rem" }}
                              onClick={() => handleOutcome(c.request_id, c.vendor_id, 'unsuccessful')}
                            >
                              Failed
                            </button>
                          </div>
                        ) : (
                          <span className="badge" style={{
                            padding: "6px 12px",
                            backgroundColor: c.outcome === 'successful' ? "rgba(124, 163, 124, 0.15)" : "rgba(192, 88, 80, 0.12)",
                            color: c.outcome === 'successful' ? "#4a704a" : "#a04038",
                            fontWeight: "700"
                          }}>
                            Outcome: {c.outcome === 'successful' ? 'Secured' : 'Unsuccessful'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Access & Security Request Status */}
            <div>
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px", color: "var(--secondary-color)" }}>Security Approvals</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
                {/* Sensitive Access Control */}
                {hasSensitiveAccess ? (
                  <div className="card" style={{ borderLeft: "4px solid var(--secondary-color)", padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h4 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--secondary-color)", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <CheckCircle2 size={16} /> Sensitive Access Granted
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
                        You have complete clearance to view restricted floor dimensions, blueprints, and tech cost sheets.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="card" style={{ borderLeft: "4px solid var(--destructive)", padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h4 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--destructive)", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <ShieldAlert size={16} /> Sensitive Blueprints Restricted
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "16px" }}>
                        Detailed blueprints, structural costings, and layout calculations require owner verification.
                      </p>
                    </div>
                    <div>
                      {sensitiveRequestSent || data.sensitiveStatus === 'pending' ? (
                        <span className="badge badge-pending" style={{ display: "inline-flex", alignItems: "center" }}>
                          <Clock size={14} style={{ marginRight: "4px" }} /> Request Pending Owner Approval
                        </span>
                      ) : data.sensitiveStatus === 'rejected' ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <span className="badge badge-restricted" style={{ alignSelf: "flex-start" }}>Access Denied</span>
                          <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem", width: "fit-content" }} onClick={() => handleRequestAccess('sensitive')}>
                            Re-request Sensitive Access
                          </button>
                        </div>
                      ) : (
                        <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => handleRequestAccess('sensitive')}>
                          Send Sensitive Access Request
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Confidential Access Control */}
                {hasConfidentialAccess ? (
                  <div className="card" style={{ borderLeft: "4px solid var(--secondary-color)", padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h4 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--secondary-color)", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <CheckCircle2 size={16} /> Confidential Access Granted
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
                        You have complete clearance to view emergency bypass controls and safe locker locations.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="card" style={{ borderLeft: "4px solid var(--destructive)", padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h4 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--destructive)", margin: "0 0 6px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <ShieldAlert size={16} /> Confidential Systems Restricted
                      </h4>
                      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "16px" }}>
                        Emergency system codes and locker spots require administrative clearance.
                      </p>
                    </div>
                    <div>
                      {confidentialRequestSent || data.confidentialStatus === 'pending' ? (
                        <span className="badge badge-pending" style={{ display: "inline-flex", alignItems: "center" }}>
                          <Clock size={14} style={{ marginRight: "4px" }} /> Request Pending Admin Approval
                        </span>
                      ) : data.confidentialStatus === 'rejected' ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <span className="badge badge-restricted" style={{ alignSelf: "flex-start" }}>Access Denied</span>
                          <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem", width: "fit-content" }} onClick={() => handleRequestAccess('confidential')}>
                            Re-request Confidential Access
                          </button>
                        </div>
                      ) : (
                        <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => handleRequestAccess('confidential')}>
                          Send Confidential Access Request
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* 3. Villa Info Tab */}
        {activeTab === "villa" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div>
              <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Villa Specifications</h1>
              <p style={{ color: "var(--text-secondary)" }}>Review room styles, materials, structures, and systems.</p>
            </div>

            {/* Villa tab list */}
            <div className="tabs" style={{ width: "100%" }}>
              <div className="tabs-list" style={{ marginBottom: "20px" }}>
                <button className={`tabs-trigger ${villaActiveTab === "overview" ? "active" : ""}`} onClick={() => setVillaActiveTab("overview")}>Overview</button>
                <button className={`tabs-trigger ${villaActiveTab === "premium" ? "active" : ""}`} onClick={() => setVillaActiveTab("premium")}>
                  {!hasPremiumAccess && <Lock size={12} style={{ marginRight: "6px" }} />} Premium Specs
                </button>
                <button className={`tabs-trigger ${villaActiveTab === "sensitive" ? "active" : ""}`} onClick={() => setVillaActiveTab("sensitive")}>
                  {!hasSensitiveAccess && <Lock size={12} style={{ marginRight: "6px" }} />} Sensitive Blueprints
                </button>
                <button className={`tabs-trigger ${villaActiveTab === "confidential" ? "active" : ""}`} onClick={() => setVillaActiveTab("confidential")}>
                  {!hasConfidentialAccess && <Lock size={12} style={{ marginRight: "6px" }} />} Confidential Systems
                </button>
              </div>

              {/* Sub tab content: Overview */}
              {villaActiveTab === "overview" && (
                <div className="grid-2" style={{ animation: "modalEnter 0.2s ease" }}>
                  <div className="card">
                    <h3 className="font-serif" style={{ fontSize: "1.4rem", borderBottom: "1px solid var(--card-border)", paddingBottom: "12px", marginBottom: "16px" }}>Property Details</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div>
                        <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>Plot Size</span>
                        <span style={{ fontSize: "1.05rem", fontWeight: "600" }}>{generic?.plotSize || "8,000 sq ft"}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>Main Entrance</span>
                        <span style={{ fontSize: "1.05rem", fontWeight: "600" }}>{generic?.mainEntrance || "South Entrance"}</span>
                      </div>
                      <div>
                        <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-secondary)", display: "block" }}>Living Room Theme</span>
                        <span style={{ fontSize: "1.05rem", fontWeight: "600" }}>{generic?.livingRoomTheme || "Warm Terracotta & Cream"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="quote-box" style={{ margin: 0, justifyContent: "center", overflow: "hidden", position: "relative", padding: 0 }}>
                    {generic?.images && generic.images.length > 0 ? (
                      <div style={{ width: "100%", height: "100%", position: "relative" }}>
                        <img 
                          src={generic.images[currentImageIndex] || generic.images[0]} 
                          alt={`Villa Exterior ${currentImageIndex + 1}`} 
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                        />
                        {generic.images.length > 1 && (
                          <>
                            {/* Prev Button */}
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentImageIndex((prev) => (prev === 0 ? generic.images.length - 1 : prev - 1));
                              }}
                              style={{
                                position: "absolute",
                                left: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "rgba(255, 255, 255, 0.7)",
                                border: "none",
                                borderRadius: "50%",
                                width: "32px",
                                height: "32px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                color: "var(--text-color)",
                                transition: "background 0.2s",
                                zIndex: 5
                              }}
                            >
                              &#10094;
                            </button>
                            {/* Next Button */}
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentImageIndex((prev) => (prev === generic.images.length - 1 ? 0 : prev + 1));
                              }}
                              style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "rgba(255, 255, 255, 0.7)",
                                border: "none",
                                borderRadius: "50%",
                                width: "32px",
                                height: "32px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                color: "var(--text-color)",
                                transition: "background 0.2s",
                                zIndex: 5
                              }}
                            >
                              &#10095;
                            </button>
                            {/* Slide indicators */}
                            <div style={{
                              position: "absolute",
                              bottom: "10px",
                              left: "50%",
                              transform: "translateX(-50%)",
                              display: "flex",
                              gap: "6px",
                              zIndex: 5
                            }}>
                              {generic.images.map((_, idx) => (
                                <div 
                                  key={idx} 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentImageIndex(idx);
                                  }}
                                  style={{
                                    width: "8px",
                                    height: "8px",
                                    borderRadius: "50%",
                                    background: idx === currentImageIndex ? "var(--accent-color)" : "rgba(255, 255, 255, 0.5)",
                                    cursor: "pointer"
                                  }}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div style={{ padding: "30px", textAlign: "center" }}>
                        <p className="quote-text">"Creating a sanctuary that feels deeply rooted in nature, warm, and elegant."</p>
                        <p className="quote-author">— The Hosts</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sub tab content: Premium */}
              {villaActiveTab === "premium" && (
                <div style={{ animation: "modalEnter 0.2s ease" }}>
                  {hasPremiumAccess ? (
                    <div className="card">
                      <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "20px", color: "var(--accent-color)" }}>Interior Accents</h3>
                      <div style={{ display: "grid", gridTemplateColumns: (premium?.images && premium.images.length > 0) || premium?.image ? "1fr 1fr" : "1fr", gap: "24px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Paint & Shades</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.paintBrand || "Asian Paints 'Antique Ivory'"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Flooring Specs</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.flooring || "Italian Marble / Terracotta"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Ceiling Designs</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.ceilingDesign || "Recessed profile LEDs"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Planters & Balconies</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{premium?.balconyDesign || "Vertical terrace garden"}</p>
                          </div>
                        </div>
                        {((premium?.images && premium.images.length > 0) || premium?.image) && (
                          <div style={{ borderRadius: "8px", overflow: "hidden", height: "100%", minHeight: "180px" }}>
                            <img 
                              src={premium.images?.[0] || premium.image} 
                              alt="Premium Interior Accent" 
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="restricted-placeholder">
                      <Lock size={24} style={{ color: "var(--accent-color)", marginBottom: "8px" }} />
                      <h3>Premium Access Required</h3>
                      <p style={{ fontSize: "0.9rem" }}>Contact owner or admin to review premium interior specifications.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Sub tab content: Sensitive */}
              {villaActiveTab === "sensitive" && (
                <div style={{ animation: "modalEnter 0.2s ease" }}>
                  {hasSensitiveAccess ? (
                    <div className="card">
                      <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "20px", color: "var(--text-color)" }}>Technical & Financial Blueprints</h3>
                      <div style={{ display: "grid", gridTemplateColumns: (sensitive?.images && sensitive.images.length > 0) || sensitive?.image ? "1fr 1fr" : "1fr", gap: "24px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Exact Costing</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.interiorCost || "₹1.2 Cr"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Owner Contact</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.ownerContact || "John Doe"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>HVAC & storage</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.privateStorage || "Basement AC units"}</p>
                          </div>
                          <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Contractor details</span>
                            <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{sensitive?.vendorDetails || "ABC / XYZ builders"}</p>
                          </div>
                        </div>
                        {((sensitive?.images && sensitive.images.length > 0) || sensitive?.image) && (
                          <div style={{ borderRadius: "8px", overflow: "hidden", height: "100%", minHeight: "180px" }}>
                            <img 
                              src={sensitive.images?.[0] || sensitive.image} 
                              alt="Sensitive Technical Blueprint" 
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="restricted-placeholder">
                      <Lock size={24} style={{ color: "var(--destructive)", marginBottom: "8px" }} />
                      <h3>Access Request Needed</h3>
                      <p style={{ fontSize: "0.9rem", marginBottom: "16px" }}>Detailed architectural blueprints require host verification.</p>
                      {sensitiveRequestSent || data?.sensitiveStatus === 'pending' ? (
                        <span className="badge badge-pending" style={{ display: "inline-flex", alignItems: "center" }}>
                          <Clock size={14} style={{ marginRight: "4px" }} /> Request Pending Owner Approval
                        </span>
                      ) : (
                        <button className="btn-primary" onClick={() => handleRequestAccess('sensitive')}>
                          Send Sensitive Access Request
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Sub tab content: Confidential */}
              {villaActiveTab === "confidential" && (
                <div style={{ animation: "modalEnter 0.2s ease" }}>
                  {hasConfidentialAccess ? (
                    <div className="card" style={{ borderColor: "var(--destructive)" }}>
                      <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--destructive)", marginBottom: "20px" }}>Emergency Systems Control</h3>
                      <div style={{ display: "grid", gridTemplateColumns: (confidential?.images && confidential.images.length > 0) || confidential?.image ? "1fr 1fr" : "1fr", gap: "24px" }}>
                        <div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "20px" }}>
                            <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Safe Locker location</span>
                              <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{confidential?.safeLocker || "Behind wardrobe panel"}</p>
                            </div>
                            <div style={{ padding: "12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}>
                              <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Emergency Bypass</span>
                              <p style={{ fontWeight: "600", margin: "4px 0 0 0" }}>{confidential?.emergencyBypass || "Pantry closet (Code: 4892#)"}</p>
                            </div>
                          </div>
                        </div>
                        {((confidential?.images && confidential.images.length > 0) || confidential?.image) && (
                          <div style={{ borderRadius: "8px", overflow: "hidden", height: "100%", minHeight: "180px" }}>
                            <img 
                              src={confidential.images?.[0] || confidential.image} 
                              alt="Confidential Security Plan" 
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="restricted-placeholder">
                      <ShieldAlert size={24} style={{ color: "var(--destructive)", marginBottom: "8px" }} />
                      <h3>Confidential Systems Restricted</h3>
                      <p style={{ fontSize: "0.9rem", marginBottom: "16px" }}>Emergency codes and bypass settings require host or administrative clearance.</p>
                      {confidentialRequestSent || data?.confidentialStatus === 'pending' ? (
                        <span className="badge badge-pending" style={{ display: "inline-flex", alignItems: "center" }}>
                          <Clock size={14} style={{ marginRight: "4px" }} /> Request Pending Admin Approval
                        </span>
                      ) : (
                        <button className="btn-primary" onClick={() => handleRequestAccess('confidential')}>
                          Send Confidential Access Request
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}

        {/* 4. Floor Layout Tab */}
        {activeTab === "layout" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div>
              <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Floor Blueprints</h1>
              <p style={{ color: "var(--text-secondary)" }}>Walk through the spatial flow of our rooms.</p>
            </div>

            {/* Ground floor plan */}
            <div className="floorplan-container">
              <h2 className="floorplan-title"><span className="floorplan-badge">G</span> Ground Floor Plan (Common Area)</h2>
              <div className="floorplan-grid">
                <div className="floorplan-room garden" style={{ gridColumn: "span 3", gridRow: "span 1" }}>Front Garden & Porch</div>
                <div className="floorplan-room" style={{ gridColumn: "span 2" }}>Grand Living Room</div>
                <div className="floorplan-room">Dining Area</div>
                <div className="floorplan-room">Kitchen</div>
                <div className="floorplan-room" style={{ gridColumn: "span 2" }}>Guest Suite</div>
              </div>
            </div>

            {/* First floor plan */}
            {hasSensitiveAccess ? (
              <div className="floorplan-container">
                <h2 className="floorplan-title"><span className="floorplan-badge">1</span> First Floor Plan (Private Quarters)</h2>
                <div className="floorplan-grid" style={{ gridTemplateRows: "repeat(2, 1fr)" }}>
                  <div className="floorplan-room master" style={{ gridColumn: "span 2" }}>Master Bedroom Suite</div>
                  <div className="floorplan-room" style={{ gridRow: "span 2" }}>Family Lounge & Home Theater</div>
                  <div className="floorplan-room">Study Loft</div>
                  <div className="floorplan-room">Bedroom 2</div>
                </div>
              </div>
            ) : (
              <div className="restricted-placeholder" style={{ width: "100%", margin: 0 }}>
                <Lock size={24} style={{ color: "var(--destructive)", marginBottom: "8px" }} />
                <h3>First Floor Blueprint Restricted</h3>
                <p style={{ fontSize: "0.9rem" }}>Blueprints for private bedrooms require sensitive data clearance approval.</p>
              </div>
            )}
          </div>
        )}

        {/* 5. FAQ Tab */}
        {activeTab === "faq" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "modalEnter 0.3s ease" }}>
            <div>
              <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Concierge Q&A</h1>
              <p style={{ color: "var(--text-secondary)" }}>Common questions regarding villa styles, colors, and building methods.</p>
            </div>

            {/* Search Bar */}
            <div className="search-container" style={{ width: "100%", maxWidth: "600px", margin: "0 auto" }}>
              <Search className="search-icon" size={18} />
              <input 
                type="search" 
                placeholder="Search specs, paints, designers..." 
                className="form-control search-input" 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
              />
            </div>

            <div className="card" style={{ padding: "16px 24px" }}>
              {filteredFAQs.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--text-secondary)", padding: "20px" }}>No matching Q&As found.</p>
              ) : (
                <div className="accordion">
                  {filteredFAQs.map((faq, index) => {
                    const isLocked = faq.restricted && !hasPremiumAccess;
                    const isOpen = !!openItems[index];

                    return (
                      <div key={index} className="accordion-item">
                        <button className="accordion-trigger" onClick={() => toggleFAQItem(index)}>
                          <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            {isLocked && <Lock size={14} style={{ color: "var(--accent-color)" }} />}
                            <span style={{ color: isLocked ? "var(--text-secondary)" : "var(--text-color)" }}>{faq.question}</span>
                          </span>
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {isOpen && (
                          <div className="accordion-content" style={{ padding: "12px 16px", backgroundColor: "#faf8f5" }}>
                            {isLocked ? (
                              <span style={{ fontStyle: "italic", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                This Q&A requires premium access credentials to reviewAsian Paint and casing specifics.
                              </span>
                            ) : (
                              faq.answer
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. Vendors Tab */}
        {activeTab === "vendors" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div>
              <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Villa Contractors & Craftsmen</h1>
              <p style={{ color: "var(--text-secondary)" }}>Specialist vendors who executed the project elements.</p>
            </div>

            {/* Filter buttons */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "flex-start" }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className="btn-secondary"
                  style={{
                    padding: "6px 14px",
                    borderRadius: "20px",
                    fontSize: "0.8rem",
                    backgroundColor: categoryFilter === cat ? "var(--accent-color)" : "transparent",
                    color: categoryFilter === cat ? "white" : "var(--text-color)",
                    borderColor: categoryFilter === cat ? "var(--accent-color)" : "var(--card-border)",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredVendors.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>No contractors listed for this filter category.</p>
            ) : (
              <div className="grid-3">
                {filteredVendors.map((vendor) => {
                  const status = getContactStatus(vendor.id || vendor._id);
                  const contactDetails = getContactInfo(vendor.id || vendor._id);

                  return (
                    <div key={vendor.id || vendor._id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                          <span className="badge" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>{vendor.category}</span>
                          {status === "approved" && <span className="badge badge-verified">Verified</span>}
                          {status === "pending" && <span className="badge badge-pending">Pending Approval</span>}
                        </div>
                        <h4 className="font-serif" style={{ fontSize: "1.25rem", margin: "0 0 6px 0" }}>{vendor.name}</h4>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: "0 0 16px 0", minHeight: "44px" }}>{vendor.scope}</p>
                      </div>

                      <div style={{ borderTop: "1px solid rgba(227, 218, 201, 0.4)", paddingTop: "14px" }}>
                        {status === "approved" ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Phone size={12} /> {contactDetails?.phone || vendor.phone}</span>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px", wordBreak: "break-all" }}><Mail size={12} /> {contactDetails?.email || vendor.email}</span>
                          </div>
                        ) : status === "pending" ? (
                          <button className="btn-secondary" style={{ width: "100%", padding: "6px", fontSize: "0.8rem", cursor: "not-allowed", opacity: 0.7 }} disabled>Awaiting Owner Release</button>
                        ) : (
                          <button className="btn-primary" style={{ width: "100%", padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleRequestContact(vendor.id || vendor._id)}>Request Contact Info</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Sidebar Responsive CSS overrides */}
      <style>{`
        /* Desktop styles */
        @media (min-width: 993px) {
          .sidebar {
            width: 72px !important;
          }
          .sidebar:hover {
            width: 280px !important;
          }
          .sidebar-label {
            opacity: 0;
            max-width: 0;
            transition: opacity 0.15s ease, max-width 0.15s ease;
            white-space: nowrap;
            overflow: hidden;
            display: inline-block;
            vertical-align: middle;
          }
          .sidebar:hover .sidebar-label {
            opacity: 1;
            max-width: 220px;
          }
          .main-content-panel {
            margin-left: 72px !important;
            width: calc(100% - 72px) !important;
            transition: margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
          }
          .sidebar:hover ~ .main-content-panel {
            margin-left: 280px !important;
            width: calc(100% - 280px) !important;
          }
        }

        /* Mobile styles */
        @media (max-width: 992px) {
          .sidebar {
            width: 280px !important;
            transform: ${sidebarOpen ? "translateX(0)" : "translateX(-100%)"} !important;
            box-shadow: ${sidebarOpen ? "0 4px 20px rgba(0,0,0,0.15)" : "none"};
          }
          .sidebar-label {
            opacity: 1 !important;
            max-width: none !important;
            display: inline-block !important;
          }
          .main-content-panel {
            margin-left: 0 !important;
            width: 100% !important;
            padding: 20px !important;
          }
          .mobile-header {
            display: flex !important;
          }
        }
      `}</style>

    </div>
  );
}

export default Dashboard;
