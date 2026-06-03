import React, { useEffect, useState } from "react";
import { 
  getPendingRequests, reviewRequest, getRawVilla, updateVilla, 
  getAnnouncements, createAnnouncement, deleteAnnouncement, 
  getGraphData, getAdminVendorRequests, reviewVendorRequest,
  getPastRequests, getPastVendorRequests, getRoles, addRole, adminCreateUser, getVendorCategories,
  forgotPassword, getAdminUsers, updateAdminUser, deleteAdminUser, getActivityStats, adminResetPassword,
  getVendorsList
} from "../services/api";
import ForceGraph2D from "react-force-graph-2d";
import { 
  Users, ShieldAlert, Activity, CheckCircle2, Clock, Trash2, Send, Database, 
  Network, UserPlus, PlusCircle, Menu, X, LogOut, Edit, HelpCircle, Lock, Calendar, LayoutDashboard, Eye, Phone, Mail
} from "lucide-react";
import JSONEditor from "../components/JSONEditor";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Requests state
  const [requests, setRequests] = useState([]);
  const [vendorRequests, setVendorRequests] = useState([]);
  const userId = localStorage.getItem("userId");

  // Content Manager state
  const [cmsType, setCmsType] = useState("generic");
  const [cmsData, setCmsData] = useState("");
  const [isEditingCMS, setIsEditingCMS] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  // Graph state
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });

  // Past requests state
  const [pastRequests, setPastRequests] = useState([]);
  const [pastVendorRequests, setPastVendorRequests] = useState([]);

  // Users & Roles state
  const [roles, setRoles] = useState([]);
  const [newRoleName, setNewRoleName] = useState("");
  
  // New User Form state
  const [newUser, setNewUser] = useState({
    name: "",
    phone: "",
    email: "",
    role: "user",
    password: "",
    category: "",
    otherCategory: "",
    accessibility: "sensitive",
    isNamePrivate: false,
    isEmailPrivate: false,
    isPhonePrivate: false
  });
  const [categories, setCategories] = useState([]);

  // Vendor Directory state
  const [vendorsList, setVendorsList] = useState([]);
  const [showAddVendorModal, setShowAddVendorModal] = useState(false);
  const [newVendor, setNewVendor] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    category: "Electrical",
    otherCategory: "",
    accessibility: "sensitive",
    isNamePrivate: false,
    isEmailPrivate: false,
    isPhonePrivate: false
  });

  // New admin features states
  const [usersList, setUsersList] = useState([]);
  const [activityStats, setActivityStats] = useState({ registrations: [], logins: [] });
  const [editingUser, setEditingUser] = useState(null);
  const [viewingVendorDetails, setViewingVendorDetails] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [graphFilter, setGraphFilter] = useState("all");
  const [accessSubFilter, setAccessSubFilter] = useState("general");

  useEffect(() => {
    fetchRequests();
    fetchVendorRequests();
    fetchAnnouncements();
    fetchGraphData();
    fetchPastRequests();
    fetchPastVendorRequests();
    fetchRoles();
    fetchCategories();
    fetchUsersList();
    fetchActivityStatsData();
    fetchVendorsList();
  }, []);

  useEffect(() => {
    if (activeTab === "content") {
      fetchRawData(cmsType);
      setIsEditingCMS(false);
    }
  }, [activeTab, cmsType]);

  const fetchRequests = () => {
    getPendingRequests(userId).then(res => setRequests(res.data)).catch(console.error);
  };

  const fetchVendorRequests = () => {
    getAdminVendorRequests().then(res => setVendorRequests(res.data)).catch(console.error);
  };

  const fetchPastRequests = () => {
    getPastRequests().then(res => setPastRequests(res.data)).catch(console.error);
  };

  const fetchPastVendorRequests = () => {
    getPastVendorRequests().then(res => setPastVendorRequests(res.data)).catch(console.error);
  };

  const fetchRoles = () => {
    getRoles().then(res => setRoles(res.data)).catch(console.error);
  };

  const fetchCategories = () => {
    getVendorCategories().then(res => setCategories(res.data)).catch(console.error);
  };

  const handleReview = async (reqId, uId, status) => {
    try {
      await reviewRequest({ requestId: reqId, userId: uId, status }, userId);
      alert(`Request ${status}`);
      fetchRequests();
      fetchPastRequests();
      fetchGraphData(); // refresh graph
    } catch (err) {
      alert("Error processing review");
    }
  };

  const handleReviewVendor = async (reqId, uId, vId, status) => {
    try {
      await reviewVendorRequest({ requestId: reqId, userId: uId, vendorId: vId, status });
      alert(`Vendor request ${status}`);
      fetchVendorRequests();
      fetchPastVendorRequests();
      fetchGraphData();
    } catch(err) { alert("Error processing request"); }
  };

  const fetchUsersList = async () => {
    try {
      const res = await getAdminUsers();
      setUsersList(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchActivityStatsData = async () => {
    try {
      const res = await getActivityStats();
      setActivityStats(res.data);
    } catch (err) {
      console.error("Error fetching activity stats:", err);
    }
  };

  const fetchVendorsList = async () => {
    try {
      const res = await getVendorsList();
      setVendorsList(res.data);
    } catch (err) {
      console.error("Error fetching vendors:", err);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser({
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      category: user.category || "",
      accessibility: user.accessibility || "generic",
      password: "",
      isNamePrivate: user.is_name_private || user.isNamePrivate || false,
      isEmailPrivate: user.is_email_private || user.isEmailPrivate || false,
      isPhonePrivate: user.is_phone_private || user.isPhonePrivate || false
    });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const payload = { ...editingUser };
      if (!payload.password) delete payload.password;
      await updateAdminUser(editingUser.id, payload);
      alert("User updated successfully!");
      setEditingUser(null);
      fetchUsersList();
      fetchGraphData();
      fetchVendorsList();
    } catch (err) {
      alert("Error updating user: " + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user? This will also clear all their requests and relationship mappings.")) return;
    try {
      await deleteAdminUser(id);
      alert("User deleted successfully!");
      fetchUsersList();
      fetchGraphData();
      fetchVendorsList();
    } catch (err) {
      alert("Error deleting user: " + (err.response?.data?.error || err.message));
    }
  };

  const handleResetPasswordRequest = async (reqId, targetUserId, userName) => {
    const newPassword = window.prompt(`Enter new password for ${userName}:`);
    if (!newPassword) return;
    try {
      await adminResetPassword(targetUserId, newPassword);
      await reviewRequest({ requestId: reqId, userId: targetUserId, status: 'approved' }, userId);
      alert(`Password has been successfully updated for ${userName}.`);
      fetchRequests();
      fetchPastRequests();
    } catch (err) {
      alert("Error resetting password: " + (err.response?.data?.error || err.message));
    }
  };

  const handleAddRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    try {
      await addRole({ name: newRoleName.trim() });
      alert("Role added successfully!");
      setNewRoleName("");
      fetchRoles();
    } catch (err) {
      alert("Error adding role: " + (err.response?.data?.error || err.message));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const finalCategory = newUser.category === "Other" ? newUser.otherCategory : newUser.category;
      await adminCreateUser({
        ...newUser,
        category: newUser.role === 'vendor' ? finalCategory : null,
        isNamePrivate: newUser.role === 'vendor' ? newUser.isNamePrivate : false,
        isEmailPrivate: newUser.role === 'vendor' ? newUser.isEmailPrivate : false,
        isPhonePrivate: newUser.role === 'vendor' ? newUser.isPhonePrivate : false
      });
      alert(`User created successfully: ${newUser.name}`);
      setNewUser({
        name: "",
        phone: "",
        email: "",
        role: "user",
        password: "",
        category: "",
        otherCategory: "",
        accessibility: "sensitive",
        isNamePrivate: false,
        isEmailPrivate: false,
        isPhonePrivate: false
      });
      fetchGraphData(); // update network graph
      fetchUsersList();
      fetchActivityStatsData();
      fetchVendorsList();
    } catch (err) {
      alert("Error creating user: " + (err.response?.data?.error || err.message));
    }
  };

  const handleAddVendorSubmit = async (e) => {
    e.preventDefault();
    try {
      const finalCategory = newVendor.category === "Other" ? newVendor.otherCategory : newVendor.category;
      await adminCreateUser({
        ...newVendor,
        role: "vendor",
        category: finalCategory,
        isNamePrivate: newVendor.isNamePrivate,
        isEmailPrivate: newVendor.isEmailPrivate,
        isPhonePrivate: newVendor.isPhonePrivate
      });
      alert(`Vendor created successfully: ${newVendor.name}`);
      setShowAddVendorModal(false);
      setNewVendor({
        name: "",
        phone: "",
        email: "",
        password: "",
        category: "Electrical",
        otherCategory: "",
        accessibility: "sensitive",
        isNamePrivate: false,
        isEmailPrivate: false,
        isPhonePrivate: false
      });
      fetchVendorsList();
      fetchUsersList();
      fetchGraphData();
      fetchActivityStatsData();
    } catch (err) {
      alert("Error creating vendor: " + (err.response?.data?.error || err.message));
    }
  };

  // Content Manager
  const fetchRawData = async (type) => {
    try {
      const res = await getRawVilla(type);
      setCmsData(res.data ? JSON.stringify(res.data.data, null, 2) : "{}");
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCMS = async (updatedJsonString) => {
    try {
      const parsedData = JSON.parse(updatedJsonString);
      await updateVilla(cmsType, parsedData);
      alert(`${cmsType.toUpperCase()} data updated successfully!`);
      setCmsData(updatedJsonString);
      setIsEditingCMS(false);
    } catch (err) {
      alert("Invalid JSON format! " + err.message);
    }
  };

  // Announcements
  const fetchAnnouncements = async () => {
    try {
      const res = await getAnnouncements();
      setAnnouncements(res.data);
    } catch(err) { console.error(err); }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await createAnnouncement({ title: newTitle, content: newContent });
      setNewTitle("");
      setNewContent("");
      fetchAnnouncements();
      alert("Announcement posted!");
    } catch(err) { alert("Error posting announcement"); }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await deleteAnnouncement(id);
      fetchAnnouncements();
    } catch(err) { alert("Error deleting announcement"); }
  };

  // Graph Viewer
  const fetchGraphData = async () => {
    try {
      const res = await getGraphData();
      setGraphData(res.data);
    } catch(err) { console.error(err); }
  };

  const getFilteredGraphData = () => {
    if (!graphData.nodes || !graphData.links) return { nodes: [], links: [] };
    if (graphFilter === "all") return graphData;

    let filteredLinks = [];
    let filteredNodes = [];

    if (graphFilter === "accessibility") {
      const displayNames = {
        general: "General Info",
        premium: "Premium Info",
        sensitive: "Sensitive Info",
        confidential: "Confidential Info"
      };
      const targetDisplayName = displayNames[accessSubFilter] || "General Info";
      const targetNodeId = "acc_" + accessSubFilter;

      const accNode = {
        id: targetNodeId,
        label: "Accessibility",
        properties: { name: targetDisplayName }
      };

      const ranks = {
        generic: 1,
        general: 1,
        premium: 2,
        sensitive: 3,
        confidential: 4
      };

      const targetRank = ranks[accessSubFilter] || 1;

      // Compile user accessibility levels from HAS_ACCESSIBILITY links and node properties
      const userAccMap = {};
      const accNodes = {};
      
      graphData.nodes.forEach(n => {
        if (n.label === "Accessibility") {
          accNodes[n.id] = n.properties?.name || "";
        }
      });

      graphData.links.forEach(l => {
        if (l.label === "HAS_ACCESSIBILITY" || l.type === "HAS_ACCESSIBILITY") {
          const sourceId = typeof l.source === 'object' ? l.source.id : l.source;
          const targetId = typeof l.target === 'object' ? l.target.id : l.target;
          if (accNodes[targetId]) {
            userAccMap[sourceId] = accNodes[targetId];
          }
        }
      });

      // Filter user nodes that meet the criteria
      const userNodes = graphData.nodes.filter(n => {
        if (n.label !== "User") return false;
        const rawUserAcc = n.properties?.accessibility || userAccMap[n.id] || "premium";
        const userAcc = rawUserAcc.toLowerCase();
        const userRank = ranks[userAcc] || 1;
        return userRank >= targetRank;
      });

      filteredNodes = [accNode, ...userNodes];

      // Build explicit links from user nodes to accessibility node
      filteredLinks = userNodes.map(u => ({
        source: u.id,
        target: targetNodeId,
        label: "HAS_ACCESSIBILITY"
      }));

    } else if (graphFilter === "contact_info") {
      // Find who contacted who
      filteredLinks = graphData.links.filter(l => l.type === "HAS_CONTACTED" || l.label === "HAS_CONTACTED");

      const connectedNodeIds = new Set();
      filteredLinks.forEach(link => {
        const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
        const targetId = typeof link.target === 'object' ? link.target.id : link.target;
        connectedNodeIds.add(sourceId);
        connectedNodeIds.add(targetId);
      });

      filteredNodes = graphData.nodes.filter(node => connectedNodeIds.has(node.id));
    }

    return { nodes: filteredNodes, links: filteredLinks };
  };

  const renderActivityStatsChart = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    const data = dates.map(date => {
      const regObj = activityStats.registrations.find(r => r.date === date);
      const loginObj = activityStats.logins.find(l => l.date === date);
      return {
        date: date.substring(5),
        registrations: regObj ? regObj.count : 0,
        logins: loginObj ? loginObj.count : 0
      };
    });

    const maxVal = Math.max(...data.map(d => Math.max(d.registrations, d.logins, 1)));
    const chartHeight = 130;
    const chartWidth = 500;
    const barWidth = 24;
    const gap = 16;
    const stepX = barWidth * 2 + gap;

    return (
      <div className="card" style={{ marginBottom: "20px" }}>
        <h3 className="font-serif" style={{ fontSize: "1.3rem", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
          <Calendar size={18} />
          Registration & Login Activity (Past 7 Days)
        </h3>
        <div style={{ overflowX: "auto" }}>
          <svg viewBox={`0 0 ${chartWidth} 180`} style={{ width: "100%", minWidth: "400px", height: "auto" }}>
            <line x1="40" y1="10" x2={chartWidth} y2="10" stroke="#f1eeea" strokeWidth="1" />
            <line x1="40" y1="70" x2={chartWidth} y2="70" stroke="#f1eeea" strokeWidth="1" />
            <line x1="40" y1="130" x2={chartWidth} y2="130" stroke="#b9b2a7" strokeWidth="1.5" />

            <text x="30" y="15" fill="#8c7e75" fontSize="10" textAnchor="end">{maxVal}</text>
            <text x="30" y="75" fill="#8c7e75" fontSize="10" textAnchor="end">{Math.round(maxVal / 2)}</text>
            <text x="30" y="135" fill="#8c7e75" fontSize="10" textAnchor="end">0</text>

            {data.map((d, index) => {
              const regBarHeight = (d.registrations / maxVal) * chartHeight;
              const loginBarHeight = (d.logins / maxVal) * chartHeight;
              const xCoord = 50 + index * stepX;

              return (
                <g key={d.date}>
                  <rect x={xCoord} y={130 - regBarHeight} width={barWidth} height={regBarHeight} fill="var(--accent-color)" rx="3" />
                  <rect x={xCoord + barWidth + 4} y={130 - loginBarHeight} width={barWidth} height={loginBarHeight} fill="var(--secondary-color)" rx="3" />
                  {d.registrations > 0 && (
                    <text x={xCoord + barWidth/2} y={125 - regBarHeight} fill="var(--accent-color)" fontSize="9" fontWeight="bold" textAnchor="middle">{d.registrations}</text>
                  )}
                  {d.logins > 0 && (
                    <text x={xCoord + barWidth + 4 + barWidth/2} y={125 - loginBarHeight} fill="var(--secondary-color)" fontSize="9" fontWeight="bold" textAnchor="middle">{d.logins}</text>
                  )}
                  <text x={xCoord + barWidth + 2} y="155" fill="#382c26" fontSize="10" textAnchor="middle">{d.date}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div style={{ display: "flex", gap: "20px", marginTop: "10px", justifyContent: "center", fontSize: "0.85rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ display: "inline-block", width: "12px", height: "12px", backgroundColor: "var(--accent-color)", borderRadius: "3px" }}></span>
            <span>Registrations</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ display: "inline-block", width: "12px", height: "12px", backgroundColor: "var(--secondary-color)", borderRadius: "3px" }}></span>
            <span>Logins</span>
          </div>
        </div>
      </div>
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    alert("You have signed out.");
    window.location.href = "/";
  };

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
        <div style={{ flex: 1, overflowY: "auto", minHeight: 0, scrollbarWidth: "none", display: "flex", flexDirection: "column" }} className="sidebar-scrollable-content">
          {/* Header with always-visible Hamburger Icon */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px", borderBottom: "1px solid #f1eeea", paddingBottom: "16px", overflow: "hidden" }}>
            <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
              <Menu size={20} style={{ color: "var(--accent-color)" }} />
            </div>
            <div className="sidebar-label" style={{ margin: 0 }}>
              <h2 className="font-serif" style={{ fontSize: "1.2rem", color: "var(--text-color)", margin: 0, lineHeight: "1.2" }}>Host Dashboard</h2>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.7rem", display: "block", marginTop: "2px" }}>
                Serene Palms Control
              </span>
            </div>
          </div>

          {/* Stats Summaries - Visible only when sidebar is expanded */}
          <div className="sidebar-label" style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "24px", width: "calc(100% - 10px)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", backgroundColor: "#faf8f5", borderRadius: "8px", fontSize: "0.8rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Access Requests</span>
              <span className="badge badge-restricted" style={{ fontWeight: "700" }}>{requests.length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", backgroundColor: "#faf8f5", borderRadius: "8px", fontSize: "0.8rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Vendor Requests</span>
              <span className="badge badge-pending" style={{ fontWeight: "700" }}>{vendorRequests.length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", backgroundColor: "#faf8f5", borderRadius: "8px", fontSize: "0.8rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Announcements</span>
              <span className="badge badge-verified" style={{ fontWeight: "700" }}>{announcements.length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", backgroundColor: "#faf8f5", borderRadius: "8px", fontSize: "0.8rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Network Nodes</span>
              <span className="badge" style={{ backgroundColor: "#e2e8f0", color: "#4a5568", fontWeight: "700" }}>{graphData.nodes.length}</span>
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button 
              className={`tabs-trigger ${activeTab === "dashboard" ? "active" : ""}`} 
              onClick={() => { setActiveTab("dashboard"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <LayoutDashboard size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Dashboard Summary</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "requests" ? "active" : ""}`} 
              onClick={() => { setActiveTab("requests"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <ShieldAlert size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Access Requests</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "users" ? "active" : ""}`} 
              onClick={() => { setActiveTab("users"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <UserPlus size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>User & Roles</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "vendors" ? "active" : ""}`} 
              onClick={() => { setActiveTab("vendors"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Users size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Vendor Directory</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "content" ? "active" : ""}`} 
              onClick={() => { setActiveTab("content"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Database size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Content Manager</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "announcements" ? "active" : ""}`} 
              onClick={() => { setActiveTab("announcements"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Activity size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Announcements</span>
            </button>
            
            <button 
              className={`tabs-trigger ${activeTab === "graph" ? "active" : ""}`} 
              onClick={() => { setActiveTab("graph"); setSidebarOpen(false); }}
              style={{ width: "100%", justifyContent: "flex-start", display: "flex", alignItems: "center", border: "none", background: "none", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", fontSize: "0.9rem" }}
            >
              <div style={{ minWidth: "20px", display: "flex", justifyContent: "center" }}>
                <Network size={18} />
              </div>
              <span className="sidebar-label" style={{ marginLeft: "10px" }}>Relationship Graph</span>
            </button>
          </div>
        </div>

        {/* Sidebar Profile & Logout */}
        <div style={{ borderTop: "1px solid #f1eeea", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px", overflow: "hidden", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ minWidth: "36px", height: "36px", borderRadius: "50%", backgroundColor: "var(--accent-color)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
              A
            </div>
            <div className="sidebar-label">
              <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-color)", margin: 0 }}>Administrator</p>
              <span className="badge badge-restricted" style={{ fontSize: "0.65rem", padding: "1px 5px", marginTop: "2px", display: "inline-block" }}>Host Admin</span>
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
        
        {/* Mobile Navbar Header */}
        <div className="mobile-header" style={{ display: "none", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 className="font-serif" style={{ fontSize: "1.3rem", margin: 0 }}>Serene Palms Admin</h2>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: "none", cursor: "pointer", padding: "5px" }}>
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Dashboard Summary Tab */}
        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            {/* Header */}
            <div>
              <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Host Dashboard Overview</h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "1.05rem" }}>
                Welcome to the administration panel. Here is a summary of your villa activities.
              </p>
            </div>

            {/* Metrics cards */}
            <div className="metrics-grid">
              <div className="metric-card" style={{ cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease" }} onClick={() => setActiveTab("requests")}>
                <div className="metric-header">
                  <span className="metric-label" style={{ fontWeight: "600" }}>Access Requests</span>
                  <div className="metric-icon-bg" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                    <ShieldAlert size={18} />
                  </div>
                </div>
                <span className="metric-value" style={{ fontSize: "2.2rem", fontWeight: "700", margin: "8px 0" }}>{requests.length}</span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Pending sensitive details</span>
              </div>

              <div className="metric-card" style={{ cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease" }} onClick={() => setActiveTab("requests")}>
                <div className="metric-header">
                  <span className="metric-label" style={{ fontWeight: "600" }}>Vendor Requests</span>
                  <div className="metric-icon-bg" style={{ backgroundColor: "rgba(124, 163, 124, 0.15)", color: "var(--secondary-color)" }}>
                    <Users size={18} />
                  </div>
                </div>
                <span className="metric-value" style={{ fontSize: "2.2rem", fontWeight: "700", margin: "8px 0" }}>{vendorRequests.length}</span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Pending contact approvals</span>
              </div>

              <div className="metric-card" style={{ cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease" }} onClick={() => setActiveTab("announcements")}>
                <div className="metric-header">
                  <span className="metric-label" style={{ fontWeight: "600" }}>Announcements</span>
                  <div className="metric-icon-bg" style={{ backgroundColor: "rgba(227, 218, 201, 0.3)", color: "var(--text-color)" }}>
                    <Activity size={18} />
                  </div>
                </div>
                <span className="metric-value" style={{ fontSize: "2.2rem", fontWeight: "700", margin: "8px 0" }}>{announcements.length}</span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Active notice board posts</span>
              </div>

              <div className="metric-card" style={{ cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease" }} onClick={() => setActiveTab("graph")}>
                <div className="metric-header">
                  <span className="metric-label" style={{ fontWeight: "600" }}>Network Nodes</span>
                  <div className="metric-icon-bg" style={{ backgroundColor: "rgba(211, 107, 57, 0.05)", color: "var(--text-secondary)" }}>
                    <Network size={18} />
                  </div>
                </div>
                <span className="metric-value" style={{ fontSize: "2.2rem", fontWeight: "700", margin: "8px 0" }}>{graphData.nodes.length}</span>
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Active graph entities</span>
              </div>
            </div>

            {/* Daily Activity Chart */}
            {renderActivityStatsChart()}

            {/* Quick Status Info */}
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.3rem", marginBottom: "12px" }}>System Status</h3>
              <p style={{ color: "var(--text-color)", fontSize: "0.95rem", lineHeight: "1.6", margin: 0 }}>
                The systems are fully operational. There are currently <strong>{requests.length + vendorRequests.length}</strong> actions requiring your attention. Hover over the sidebar menu or select a card above to inspect in detail.
              </p>
            </div>
          </div>
        )}

        {/* Access Requests Tab */}
        {activeTab === "requests" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Pending Sensitive Data & Reset Requests</h3>
              {requests.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No pending requests.</p> : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Guest Name</th>
                        <th>Access Type</th>
                        <th>Request Date</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map(req => (
                        <tr key={req.id}>
                          <td style={{ fontWeight: "600" }}>{req.name} (ID: {req.user_id})</td>
                          <td>
                            <span className={`badge ${req.type === 'password_reset' ? 'badge-pending' : 'badge-restricted'}`}>
                              {req.type === 'password_reset' ? 'Password Reset' : (req.type || "Sensitive Info")}
                            </span>
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>{req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A'}</td>
                          <td>
                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                              {req.type === 'password_reset' ? (
                                <button 
                                  className="btn-primary" 
                                  style={{ backgroundColor: "var(--accent-color)", borderColor: "var(--accent-color)", padding: "6px 12px", fontSize: "0.8rem" }} 
                                  onClick={() => handleResetPasswordRequest(req.id, req.user_id, req.name)}
                                >
                                  Reset Password
                                </button>
                              ) : (
                                <button 
                                  className="btn-primary" 
                                  style={{ backgroundColor: "var(--secondary-color)", borderColor: "var(--secondary-color)", padding: "6px 12px", fontSize: "0.8rem" }} 
                                  onClick={() => handleReview(req.id, req.user_id, 'approved')}
                                >
                                  Approve
                                </button>
                              )}
                              <button className="btn-secondary" style={{ color: "var(--destructive)", borderColor: "var(--card-border)", padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleReview(req.id, req.user_id, 'rejected')}>
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Pending Vendor Contact Requests</h3>
              {vendorRequests.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No pending vendor requests.</p> : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Requested Vendor</th>
                        <th>Request Date</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vendorRequests.map(req => (
                        <tr key={req.id}>
                          <td style={{ fontWeight: "600" }}>{req.user_name} (ID: {req.user_id})</td>
                          <td>{req.vendor_name} (ID: {req.vendor_id})</td>
                          <td style={{ color: "var(--text-secondary)" }}>{req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A'}</td>
                          <td>
                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                              <button className="btn-primary" style={{ backgroundColor: "var(--secondary-color)", borderColor: "var(--secondary-color)", padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleReviewVendor(req.id, req.user_id, req.vendor_id, 'approved')}>
                                Approve
                              </button>
                              <button className="btn-secondary" style={{ color: "var(--destructive)", borderColor: "var(--card-border)", padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleReviewVendor(req.id, req.user_id, req.vendor_id, 'rejected')}>
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Past Requests */}
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Past Sensitive Data Requests</h3>
              {pastRequests.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No past requests.</p> : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Guest Name</th>
                        <th>Access Type</th>
                        <th>Request Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastRequests.map(req => (
                        <tr key={req.id}>
                          <td style={{ fontWeight: "600" }}>{req.name} (ID: {req.user_id})</td>
                          <td><span className="badge badge-restricted">{req.type || "Sensitive Info"}</span></td>
                          <td style={{ color: "var(--text-secondary)" }}>{req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A'}</td>
                          <td>
                            <span className={`badge ${req.status === 'approved' ? 'badge-verified' : 'badge-restricted'}`}>
                              {req.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Past Vendor Requests */}
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Past Vendor Contact Requests (Outcome History)</h3>
              {pastVendorRequests.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No past vendor requests.</p> : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Requested Vendor</th>
                        <th>Request Date</th>
                        <th>Status</th>
                        <th>Contract Outcome</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastVendorRequests.map(req => (
                        <tr key={req.id}>
                          <td style={{ fontWeight: "600" }}>{req.user_name} (ID: {req.user_id})</td>
                          <td>{req.vendor_name} (ID: {req.vendor_id})</td>
                          <td style={{ color: "var(--text-secondary)" }}>{req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A'}</td>
                          <td>
                            <span className={`badge ${req.status === 'approved' ? 'badge-verified' : 'badge-restricted'}`}>
                              {req.status}
                            </span>
                          </td>
                          <td>
                            {req.outcome === 'successful' ? (
                              <span className="badge" style={{ backgroundColor: "rgba(124, 163, 124, 0.15)", color: "#4a704a", borderColor: "rgba(124, 163, 124, 0.3)" }}>Successful Contract</span>
                            ) : req.outcome === 'unsuccessful' ? (
                              <span className="badge" style={{ backgroundColor: "rgba(192, 88, 80, 0.12)", color: "#a04038", borderColor: "rgba(192, 88, 80, 0.25)" }}>Unsuccessful Contract</span>
                            ) : (
                              <span className="badge" style={{ backgroundColor: "rgba(211, 152, 67, 0.12)", color: "#b37424", borderColor: "rgba(211, 152, 67, 0.25)" }}>No Outcome Reported</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* User & Roles Tab */}
        {activeTab === "users" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            {renderActivityStatsChart()}

            <div className="grid-2">
              {/* Add New User Card */}
              <div className="card">
                <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Create New User</h3>
                <form onSubmit={handleCreateUser}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="John Doe"
                      value={newUser.name}
                      onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="+1 234 567 8900"
                      value={newUser.phone}
                      onChange={e => setNewUser({ ...newUser, phone: e.target.value })}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      className="form-control" 
                      placeholder="john@example.com"
                      value={newUser.email}
                      onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="Password"
                      value={newUser.password}
                      onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <select 
                      className="form-control"
                      value={newUser.role}
                      onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                    >
                      {roles.map(r => (
                        <option key={r.id || r.name} value={r.name}>
                          {r.name === "family" ? "Family Member" : r.name.charAt(0).toUpperCase() + r.name.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Data Accessibility</label>
                    <select 
                      className="form-control"
                      value={newUser.accessibility}
                      onChange={e => setNewUser({ ...newUser, accessibility: e.target.value })}
                    >
                      <option value="sensitive">Sensitive</option>
                      <option value="premium">Premium</option>
                      <option value="confidential">Confidential</option>
                    </select>
                  </div>

                  {newUser.role === "vendor" && (
                    <div className="form-group">
                      <label>Vendor Category</label>
                      <select 
                        className="form-control"
                        value={newUser.category}
                        onChange={e => setNewUser({ ...newUser, category: e.target.value })}
                        required
                      >
                        <option value="" disabled>Select Vendor Category</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {newUser.role === "vendor" && newUser.category === "Other" && (
                    <div className="form-group">
                      <label>Specify Category</label>
                      <input 
                        type="text" 
                        className="form-control"
                        placeholder="Specify Category" 
                        value={newUser.otherCategory} 
                        onChange={e => setNewUser({ ...newUser, otherCategory: e.target.value })} 
                        required 
                      />
                    </div>
                  )}

                  {newUser.role === "vendor" && (
                    <div style={{ margin: "15px 0", display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)" }}>Privacy Settings</span>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                        <input 
                          type="checkbox" 
                          checked={newUser.isNamePrivate} 
                          onChange={e => setNewUser({ ...newUser, isNamePrivate: e.target.checked })} 
                        />
                        Keep Name Private
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                        <input 
                          type="checkbox" 
                          checked={newUser.isEmailPrivate} 
                          onChange={e => setNewUser({ ...newUser, isEmailPrivate: e.target.checked })} 
                        />
                        Keep Email Private
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                        <input 
                          type="checkbox" 
                          checked={newUser.isPhonePrivate} 
                          onChange={e => setNewUser({ ...newUser, isPhonePrivate: e.target.checked })} 
                        />
                        Keep Phone Number Private
                      </label>
                    </div>
                  )}

                  <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                    Create User
                  </button>
                </form>
              </div>

              {/* Add New Role Card */}
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <div className="card">
                  <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Add New User Role</h3>
                  <form onSubmit={handleAddRole}>
                    <div className="form-group">
                      <label>Role Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. visitors, guests, relatives"
                        value={newRoleName}
                        onChange={e => setNewRoleName(e.target.value)}
                        required 
                      />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "10px" }}>
                      Add Role
                    </button>
                  </form>
                </div>

                <div className="card" style={{ flex: 1 }}>
                  <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Existing User Roles</h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {roles.map(r => (
                      <span key={r.id || r.name} className="badge badge-verified" style={{ padding: "8px 14px", fontSize: "0.85rem", textTransform: "capitalize" }}>
                        {r.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Manage Users and Accounts List */}
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Manage Registered Users</h3>
              {usersList.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No users loaded.</p> : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role / Class</th>
                        <th>Accessibility</th>
                        <th>Contact info</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map(u => (
                        <tr key={u.id}>
                          <td style={{ fontWeight: "600" }}>{u.name}</td>
                          <td>
                            <span className="badge badge-pending" style={{ textTransform: "capitalize" }}>{u.role}</span>
                            {u.category && <span className="badge badge-verified" style={{ marginLeft: "6px" }}>{u.category}</span>}
                          </td>
                          <td>
                            <span className={`badge ${u.accessibility === 'sensitive' ? 'badge-restricted' : u.accessibility === 'premium' ? 'badge-verified' : 'badge-pending'}`} style={{ textTransform: "capitalize" }}>
                              {u.accessibility}
                            </span>
                          </td>
                          <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                            {u.email} <br /> {u.phone}
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                              <button className="btn-secondary" style={{ padding: "6px 10px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "4px" }} onClick={() => handleEditUser(u)}>
                                <Edit size={12} /> Edit
                              </button>
                              <button className="btn-secondary" style={{ color: "var(--destructive)", padding: "6px 10px", fontSize: "0.75rem" }} onClick={() => handleDeleteUser(u.id)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content Manager Tab */}
        {activeTab === "content" && (
          <div className="card" style={{ animation: "modalEnter 0.3s ease" }}>
            <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Villa Content Manager (CMS)</h3>
            <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
              <button type="button" className={`btn-secondary ${cmsType === "generic" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "generic" ? "var(--accent-color)" : "", color: cmsType === "generic" ? "white" : "" }} onClick={() => {setCmsType("generic"); setIsEditingCMS(false);}}>Generic Info</button>
              <button type="button" className={`btn-secondary ${cmsType === "premium" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "premium" ? "var(--accent-color)" : "", color: cmsType === "premium" ? "white" : "" }} onClick={() => {setCmsType("premium"); setIsEditingCMS(false);}}>Premium Info</button>
              <button type="button" className={`btn-secondary ${cmsType === "sensitive" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "sensitive" ? "var(--accent-color)" : "", color: cmsType === "sensitive" ? "white" : "" }} onClick={() => {setCmsType("sensitive"); setIsEditingCMS(false);}}>Sensitive Info</button>
              <button type="button" className={`btn-secondary ${cmsType === "confidential" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "confidential" ? "var(--accent-color)" : "", color: cmsType === "confidential" ? "white" : "" }} onClick={() => {setCmsType("confidential"); setIsEditingCMS(false);}}>Confidential Info</button>
            </div>

            <JSONEditor 
              initialData={cmsData} 
              onSave={handleSaveCMS} 
              onCancel={() => { fetchRawData(cmsType); }}
              title={cmsType}
            />
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === "announcements" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Post a New Announcement</h3>
              <form onSubmit={handlePostAnnouncement}>
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" className="form-control" placeholder="Maintenance Alert, Party Invite, etc." value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Content</label>
                  <textarea className="form-control" placeholder="Announcement details..." value={newContent} onChange={e => setNewContent(e.target.value)} required style={{ height: "100px", resize: "vertical" }} />
                </div>
                <button type="submit" className="btn-primary">
                  <Send size={14} style={{ marginRight: "4px" }} />
                  Post Announcement
                </button>
              </form>
            </div>

            <div className="card">
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Active Notices</h3>
              {announcements.length === 0 ? <p style={{ color: "var(--text-secondary)" }}>No announcements active.</p> : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {announcements.map(a => (
                    <div key={a._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "16px", border: "1px solid var(--card-border)", borderRadius: "12px" }}>
                      <div style={{ flex: 1, paddingRight: "16px" }}>
                        <h4 style={{ fontWeight: "700", margin: "0 0 4px 0" }}>{a.title}</h4>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{new Date(a.createdAt).toLocaleString()}</span>
                        <p style={{ marginTop: "8px", fontSize: "0.95rem", color: "var(--text-color)", margin: "8px 0 0 0" }}>{a.content}</p>
                      </div>
                      <button className="btn-secondary" style={{ padding: "8px", borderRadius: "50%", color: "var(--destructive)", borderColor: "transparent" }} onClick={() => handleDeleteAnnouncement(a._id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Relationship Graph Tab */}
        {activeTab === "graph" && (
          <div className="card" style={{ animation: "modalEnter 0.3s ease" }}>
            <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "8px" }}>Access Relationship Graph</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>
              Visual map of users, vendors, and approval connections stored in Neo4j.
            </p>

            {/* Neo4j Graph Filtering buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button 
                  type="button" 
                  className={`btn-secondary ${graphFilter === "all" ? "active" : ""}`}
                  style={{ backgroundColor: graphFilter === "all" ? "var(--accent-color)" : "", color: graphFilter === "all" ? "white" : "" }}
                  onClick={() => setGraphFilter("all")}
                >
                  Show All
                </button>
                <button 
                  type="button" 
                  className={`btn-secondary ${graphFilter === "accessibility" ? "active" : ""}`}
                  style={{ backgroundColor: graphFilter === "accessibility" ? "var(--accent-color)" : "", color: graphFilter === "accessibility" ? "white" : "" }}
                  onClick={() => {
                    setGraphFilter("accessibility");
                    setAccessSubFilter("general");
                  }}
                >
                  Accessibility
                </button>
                <button 
                  type="button" 
                  className={`btn-secondary ${graphFilter === "contact_info" ? "active" : ""}`}
                  style={{ backgroundColor: graphFilter === "contact_info" ? "var(--accent-color)" : "", color: graphFilter === "contact_info" ? "white" : "" }}
                  onClick={() => setGraphFilter("contact_info")}
                >
                  Contacts
                </button>
              </div>

              {/* Accessibility Sub-options */}
              {graphFilter === "accessibility" && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "12px", backgroundColor: "#fbf8f3", borderRadius: "8px", border: "1px solid var(--card-border)" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--text-secondary)", alignSelf: "center", marginRight: "8px" }}>Accessibility Filter:</span>
                  <button 
                    type="button" 
                    className={`btn-secondary ${accessSubFilter === "general" ? "active" : ""}`}
                    style={{ fontSize: "0.8rem", padding: "6px 12px", backgroundColor: accessSubFilter === "general" ? "var(--accent-color)" : "white", color: accessSubFilter === "general" ? "white" : "var(--text-color)" }}
                    onClick={() => setAccessSubFilter("general")}
                  >
                    General Info
                  </button>
                  <button 
                    type="button" 
                    className={`btn-secondary ${accessSubFilter === "premium" ? "active" : ""}`}
                    style={{ fontSize: "0.8rem", padding: "6px 12px", backgroundColor: accessSubFilter === "premium" ? "var(--accent-color)" : "white", color: accessSubFilter === "premium" ? "white" : "var(--text-color)" }}
                    onClick={() => setAccessSubFilter("premium")}
                  >
                    Premium Info
                  </button>
                  <button 
                    type="button" 
                    className={`btn-secondary ${accessSubFilter === "sensitive" ? "active" : ""}`}
                    style={{ fontSize: "0.8rem", padding: "6px 12px", backgroundColor: accessSubFilter === "sensitive" ? "var(--accent-color)" : "white", color: accessSubFilter === "sensitive" ? "white" : "var(--text-color)" }}
                    onClick={() => setAccessSubFilter("sensitive")}
                  >
                    Sensitive Info
                  </button>
                  <button 
                    type="button" 
                    className={`btn-secondary ${accessSubFilter === "confidential" ? "active" : ""}`}
                    style={{ fontSize: "0.8rem", padding: "6px 12px", backgroundColor: accessSubFilter === "confidential" ? "var(--accent-color)" : "white", color: accessSubFilter === "confidential" ? "white" : "var(--text-color)" }}
                    onClick={() => setAccessSubFilter("confidential")}
                  >
                    Confidential Info
                  </button>
                </div>
              )}
            </div>
 
            <div style={{ border: "1px solid var(--card-border)", borderRadius: "12px", overflow: "hidden", display: "flex", justifyContent: "center", background: "#fcfbf9" }}>
              {getFilteredGraphData().nodes.length > 0 ? (
                <ForceGraph2D
                  graphData={getFilteredGraphData()}
                  nodeAutoColorBy="label"
                  nodeLabel={node => {
                    if (node.label === "Accessibility") {
                      return `Accessibility: ${node.properties?.name || 'N/A'}`;
                    }
                    if (node.label === "Category") {
                      return `Category: ${node.properties?.name || 'N/A'}`;
                    }
                    if (node.label === "Role") {
                      return `Role: ${node.properties?.name || 'N/A'}`;
                    }
                    if (node.properties?.role === "vendor") {
                      const vendorCategory = node.properties?.category || "Vendor";
                      return `ID: ${node.properties?.id || 'N/A'}\nName: ${node.properties?.name || 'N/A'} (${vendorCategory})\nRole: Vendor\nEmail: ${node.properties?.email || 'N/A'}\nPhone: ${node.properties?.phone || 'N/A'}`;
                    }
                    return `ID: ${node.properties?.id || 'N/A'}\nName: ${node.properties?.name || 'N/A'}\nRole: ${node.properties?.role || 'N/A'}\nEmail: ${node.properties?.email || 'N/A'}\nPhone: ${node.properties?.phone || 'N/A'}`;
                  }}
                  nodeCanvasObject={(node, ctx, globalScale) => {
                    let label = node.properties?.name || node.properties?.id || node.label || "";
                    if (node.properties?.role === "vendor") {
                      const vendorCategory = node.properties?.category || "Vendor";
                      label = `${node.properties?.name || 'Vendor'} (${vendorCategory})`;
                    }
                    const fontSize = 13 / globalScale;
                    ctx.font = `${fontSize}px Sans-Serif`;
                    
                    let nodeColor = "#8c7e75";
                    const nodeLabel = node.label || node.labels?.[0] || "";
                    const userRole = node.properties?.role || "";
                    
                    if (nodeLabel === "Role") {
                      nodeColor = "#b93c3c";
                    } else if (nodeLabel === "Category") {
                      nodeColor = "#d69e2e";
                    } else if (nodeLabel === "Accessibility") {
                      nodeColor = "#319795";
                    } else {
                      if (userRole === "admin") nodeColor = "#6b46c1";
                      else if (userRole === "family") nodeColor = "#dd6b20";
                      else if (userRole === "vendor") nodeColor = "#38a169";
                      else if (userRole === "visitors" || userRole === "guests" || userRole === "relatives") nodeColor = "#3182ce";
                    }
 
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, 7, 0, 2 * Math.PI, false);
                    ctx.fillStyle = nodeColor;
                    ctx.fill();
 
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'top';
                    ctx.fillStyle = '#382c26';
                    ctx.fillText(label, node.x, node.y + 10);
                  }}
                  linkLabel="label"
                  linkDirectionalArrowLength={3.5}
                  linkDirectionalArrowRelPos={1}
                  width={900}
                  height={500}
                />
              ) : (
                <div style={{ padding: "40px", textAlign: "center", color: "var(--text-secondary)" }}>
                  No relationship data matching current filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vendors Directory Tab */}
        {activeTab === "vendors" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h1 className="font-serif" style={{ fontSize: "2.2rem", marginBottom: "8px" }}>Vendor Directory</h1>
                <p style={{ color: "var(--text-secondary)" }}>Manage registered contractors, craftsmen, and their privacy settings.</p>
              </div>
              <button className="btn-primary" onClick={() => setShowAddVendorModal(true)} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <PlusCircle size={18} /> Add Vendor
              </button>
            </div>

            {vendorsList.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>No vendors found in directory.</p>
            ) : (
              <div className="grid-3">
                {vendorsList.map((vendor) => (
                  <div key={vendor.id || vendor._id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                        <span className="badge" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>{vendor.category}</span>
                        {(vendor.is_name_private || vendor.is_email_private || vendor.is_phone_private) && (
                          <span className="badge badge-restricted" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            <Lock size={10} /> Private Fields
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif" style={{ fontSize: "1.25rem", margin: "0 0 12px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                        {vendor.name}
                        {vendor.is_name_private && <Lock size={12} style={{ color: "var(--destructive)" }} title="Name is hidden from users" />}
                      </h4>
                      
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <strong>Phone:</strong> {vendor.phone}
                          {vendor.is_phone_private && <span style={{ color: "var(--destructive)", fontSize: "0.75rem", marginLeft: "4px" }}>(Private)</span>}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <strong>Email:</strong> {vendor.email}
                          {vendor.is_email_private && <span style={{ color: "var(--destructive)", fontSize: "0.75rem", marginLeft: "4px" }}>(Private)</span>}
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: "1px solid rgba(227, 218, 201, 0.4)", paddingTop: "14px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <button className="btn-secondary" style={{ flex: "1 1 auto", padding: "6px 8px", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }} onClick={() => setViewingVendorDetails(vendor)}>
                        <Eye size={12} /> Details
                      </button>
                      <button className="btn-secondary" style={{ flex: "1 1 auto", padding: "6px 8px", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }} onClick={() => handleEditUser(vendor)}>
                        <Edit size={12} /> Edit
                      </button>
                      <button className="btn-secondary" style={{ color: "var(--destructive)", padding: "6px 8px", fontSize: "0.85rem" }} onClick={() => handleDeleteUser(vendor.id || vendor._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Add Vendor Modal Overlay */}
      {showAddVendorModal && (
        <div className="modal-overlay" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, overflowY: "auto", padding: "20px 0" }}>
          <div className="card" style={{ width: "90%", maxWidth: "500px", padding: "30px", animation: "modalEnter 0.3s ease", backgroundColor: "#ffffff", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Add New Vendor</h3>
            <form onSubmit={handleAddVendorSubmit}>
              <div className="form-group">
                <label>Vendor Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Acme Plumbing"
                  value={newVendor.name} 
                  onChange={e => setNewVendor({ ...newVendor, name: e.target.value })} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. +1 555-0199"
                  value={newVendor.phone} 
                  onChange={e => setNewVendor({ ...newVendor, phone: e.target.value })} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="e.g. info@acme.com"
                  value={newVendor.email} 
                  onChange={e => setNewVendor({ ...newVendor, email: e.target.value })} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="Password"
                  value={newVendor.password} 
                  onChange={e => setNewVendor({ ...newVendor, password: e.target.value })} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Vendor Category</label>
                <select 
                  className="form-control"
                  value={newVendor.category} 
                  onChange={e => setNewVendor({ ...newVendor, category: e.target.value })}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              {newVendor.category === "Other" && (
                <div className="form-group">
                  <label>Specify Category</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Specify Category"
                    value={newVendor.otherCategory} 
                    onChange={e => setNewVendor({ ...newVendor, otherCategory: e.target.value })} 
                    required 
                  />
                </div>
              )}
              <div className="form-group">
                <label>Data Accessibility</label>
                <select 
                  className="form-control" 
                  value={newVendor.accessibility} 
                  onChange={e => setNewVendor({ ...newVendor, accessibility: e.target.value })}
                >
                  <option value="sensitive">Sensitive</option>
                  <option value="premium">Premium</option>
                  <option value="confidential">Confidential</option>
                </select>
              </div>
              
              <div style={{ margin: "15px 0", display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)" }}>Privacy Settings</span>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={newVendor.isNamePrivate} 
                    onChange={e => setNewVendor({ ...newVendor, isNamePrivate: e.target.checked })} 
                  />
                  Keep Name Private
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={newVendor.isEmailPrivate} 
                    onChange={e => setNewVendor({ ...newVendor, isEmailPrivate: e.target.checked })} 
                  />
                  Keep Email Private
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={newVendor.isPhonePrivate} 
                    onChange={e => setNewVendor({ ...newVendor, isPhonePrivate: e.target.checked })} 
                  />
                  Keep Phone Number Private
                </label>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "20px", justifyContent: "flex-end" }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddVendorModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Add Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal Overlay */}
      {editingUser && (
        <div className="modal-overlay" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, overflowY: "auto", padding: "20px 0" }}>
          <div className="card" style={{ width: "90%", maxWidth: "500px", padding: "30px", animation: "modalEnter 0.3s ease", backgroundColor: "#ffffff", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Edit User: {editingUser.name}</h3>
            <form onSubmit={handleUpdateUser}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="form-control" value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="text" className="form-control" value={editingUser.phone} onChange={e => setEditingUser({ ...editingUser, phone: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" className="form-control" value={editingUser.email} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select className="form-control" value={editingUser.role} onChange={e => setEditingUser({ ...editingUser, role: e.target.value })}>
                  {roles.map(r => (
                    <option key={r.id || r.name} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>
              {editingUser.role === 'vendor' && (
                <>
                  <div className="form-group">
                    <label>Vendor Category</label>
                    <input type="text" className="form-control" value={editingUser.category || ""} onChange={e => setEditingUser({ ...editingUser, category: e.target.value })} required />
                  </div>
                  
                  <div style={{ margin: "15px 0", display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)" }}>Privacy Settings</span>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                      <input 
                        type="checkbox" 
                        checked={editingUser.isNamePrivate} 
                        onChange={e => setEditingUser({ ...editingUser, isNamePrivate: e.target.checked })} 
                      />
                      Keep Name Private
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                      <input 
                        type="checkbox" 
                        checked={editingUser.isEmailPrivate} 
                        onChange={e => setEditingUser({ ...editingUser, isEmailPrivate: e.target.checked })} 
                      />
                      Keep Email Private
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                      <input 
                        type="checkbox" 
                        checked={editingUser.isPhonePrivate} 
                        onChange={e => setEditingUser({ ...editingUser, isPhonePrivate: e.target.checked })} 
                      />
                      Keep Phone Number Private
                    </label>
                  </div>
                </>
              )}
              <div className="form-group">
                <label>Data Accessibility</label>
                <select className="form-control" value={editingUser.accessibility} onChange={e => setEditingUser({ ...editingUser, accessibility: e.target.value })}>
                  <option value="sensitive">Sensitive</option>
                  <option value="premium">Premium</option>
                  <option value="confidential">Confidential</option>
                </select>
              </div>
              <div className="form-group">
                <label>Update Password (Leave blank to keep current)</label>
                <input type="password" className="form-control" placeholder="New Password" value={editingUser.password || ""} onChange={e => setEditingUser({ ...editingUser, password: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "20px", justifyContent: "flex-end" }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Details Modal Overlay */}
      {viewingVendorDetails && (
        <div className="modal-overlay" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, overflowY: "auto", padding: "20px 0" }}>
          <div className="card" style={{ width: "90%", maxWidth: "550px", padding: "30px", animation: "modalEnter 0.3s ease", backgroundColor: "#ffffff", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--card-border)", paddingBottom: "12px", marginBottom: "20px" }}>
              <h3 className="font-serif" style={{ fontSize: "1.4rem", margin: 0, color: "var(--accent-color)" }}>Vendor Details</h3>
              <button onClick={() => setViewingVendorDetails(null)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--text-secondary)" }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Profile Card */}
              <div style={{ backgroundColor: "#faf8f5", padding: "20px", borderRadius: "10px", border: "1px solid var(--card-border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                  <h4 className="font-serif" style={{ fontSize: "1.3rem", margin: 0, fontWeight: "700" }}>{viewingVendorDetails.name}</h4>
                  <span className="badge" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>{viewingVendorDetails.category}</span>
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", margin: "0 0 16px 0" }}>{viewingVendorDetails.scope || "No scope specified"}</p>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.9rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Phone size={14} style={{ color: "var(--accent-color)" }} />
                    <span>{viewingVendorDetails.phone}</span>
                    {viewingVendorDetails.is_phone_private && <span className="badge badge-restricted" style={{ fontSize: "0.7rem", padding: "1px 5px" }}>Private</span>}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Mail size={14} style={{ color: "var(--accent-color)" }} />
                    <span>{viewingVendorDetails.email}</span>
                    {viewingVendorDetails.is_email_private && <span className="badge badge-restricted" style={{ fontSize: "0.7rem", padding: "1px 5px" }}>Private</span>}
                  </div>
                </div>
              </div>

              {/* Privacy Settings Details */}
              <div>
                <h4 className="font-serif" style={{ fontSize: "1.1rem", marginBottom: "10px", color: "var(--secondary-color)" }}>Privacy Configurations</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", textAlign: "center" }}>
                  <div style={{ padding: "10px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: viewingVendorDetails.is_name_private ? "rgba(192, 88, 80, 0.05)" : "rgba(124, 163, 124, 0.05)" }}>
                    <span style={{ fontSize: "0.75rem", display: "block", color: "var(--text-secondary)" }}>Name Privacy</span>
                    <strong style={{ fontSize: "0.85rem", color: viewingVendorDetails.is_name_private ? "var(--destructive)" : "#4a704a" }}>
                      {viewingVendorDetails.is_name_private ? "Private" : "Public"}
                    </strong>
                  </div>
                  <div style={{ padding: "10px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: viewingVendorDetails.is_email_private ? "rgba(192, 88, 80, 0.05)" : "rgba(124, 163, 124, 0.05)" }}>
                    <span style={{ fontSize: "0.75rem", display: "block", color: "var(--text-secondary)" }}>Email Privacy</span>
                    <strong style={{ fontSize: "0.85rem", color: viewingVendorDetails.is_email_private ? "var(--destructive)" : "#4a704a" }}>
                      {viewingVendorDetails.is_email_private ? "Private" : "Public"}
                    </strong>
                  </div>
                  <div style={{ padding: "10px", border: "1px solid var(--card-border)", borderRadius: "8px", backgroundColor: viewingVendorDetails.is_phone_private ? "rgba(192, 88, 80, 0.05)" : "rgba(124, 163, 124, 0.05)" }}>
                    <span style={{ fontSize: "0.75rem", display: "block", color: "var(--text-secondary)" }}>Phone Privacy</span>
                    <strong style={{ fontSize: "0.85rem", color: viewingVendorDetails.is_phone_private ? "var(--destructive)" : "#4a704a" }}>
                      {viewingVendorDetails.is_phone_private ? "Private" : "Public"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* User Interactions / Request History */}
              <div>
                <h4 className="font-serif" style={{ fontSize: "1.1rem", marginBottom: "10px", color: "var(--secondary-color)" }}>User Contact History</h4>
                {(() => {
                  const vendorId = viewingVendorDetails.id || viewingVendorDetails._id;
                  const relevantRequests = [
                    ...vendorRequests.filter(r => r.vendor_id === vendorId),
                    ...pastVendorRequests.filter(r => r.vendor_id === vendorId)
                  ];
                  
                  if (relevantRequests.length === 0) {
                    return <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0, fontStyle: "italic" }}>No contact requests have been made for this vendor.</p>;
                  }

                  return (
                    <div style={{ border: "1px solid var(--card-border)", borderRadius: "8px", overflow: "hidden", fontSize: "0.85rem" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead style={{ backgroundColor: "#faf8f5" }}>
                          <tr>
                            <th style={{ padding: "8px 12px", textAlign: "left", borderBottom: "1px solid var(--card-border)" }}>User Name</th>
                            <th style={{ padding: "8px 12px", textAlign: "left", borderBottom: "1px solid var(--card-border)" }}>Status</th>
                            <th style={{ padding: "8px 12px", textAlign: "left", borderBottom: "1px solid var(--card-border)" }}>Outcome</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relevantRequests.map(req => (
                            <tr key={req.id}>
                              <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--card-border)" }}>{req.user_name}</td>
                              <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--card-border)" }}>
                                <span className={`badge ${req.status === 'approved' ? 'badge-verified' : req.status === 'pending' ? 'badge-pending' : 'badge-restricted'}`}>
                                  {req.status}
                                </span>
                              </td>
                              <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--card-border)" }}>
                                {req.outcome === 'successful' ? "Secured" : req.outcome === 'unsuccessful' ? "Failed" : "N/A"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            </div>
            
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px", borderTop: "1px solid var(--card-border)", paddingTop: "16px" }}>
              <button className="btn-secondary" style={{ padding: "8px 20px" }} onClick={() => setViewingVendorDetails(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar hover & Responsive CSS overrides */}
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
          .sidebar-scrollable-content::-webkit-scrollbar {
            display: none;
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

export default AdminDashboard;
