import React, { useEffect, useState } from "react";
import { 
  getPendingRequests, reviewRequest, getRawVilla, updateVilla, 
  getAnnouncements, createAnnouncement, deleteAnnouncement, 
  getGraphData, getAdminVendorRequests, reviewVendorRequest 
} from "../services/api";
import ForceGraph2D from "react-force-graph-2d";
import { Users, ShieldAlert, Activity, CheckCircle2, Clock, Trash2, Send, Database, Network } from "lucide-react";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("requests");
  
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

  useEffect(() => {
    fetchRequests();
    fetchVendorRequests();
    fetchAnnouncements();
    fetchGraphData();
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

  const handleReview = async (reqId, uId, status) => {
    try {
      await reviewRequest({ requestId: reqId, userId: uId, status }, userId);
      alert(`Request ${status}`);
      fetchRequests();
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
      fetchGraphData();
    } catch(err) { alert("Error processing request"); }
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

  const handleSaveCMS = async () => {
    try {
      const parsedData = JSON.parse(cmsData);
      await updateVilla(cmsType, parsedData);
      alert(`${cmsType.toUpperCase()} data updated successfully!`);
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

  return (
    <div className="page-container">
      <div className="content-wrapper" style={{ maxWidth: "1200px" }}>
        
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "8px" }}>Host Dashboard</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Manage guest access, monitor activity, and review requests.
          </p>
        </div>

        {/* Stats Metrics Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Access Requests</span>
              <div className="metric-icon-bg" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                <ShieldAlert size={18} />
              </div>
            </div>
            <span className="metric-value">{requests.length}</span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Pending sensitive details</span>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Vendor Requests</span>
              <div className="metric-icon-bg" style={{ backgroundColor: "rgba(124, 163, 124, 0.15)", color: "var(--secondary-color)" }}>
                <Users size={18} />
              </div>
            </div>
            <span className="metric-value">{vendorRequests.length}</span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Pending contact approvals</span>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Announcements</span>
              <div className="metric-icon-bg" style={{ backgroundColor: "rgba(227, 218, 201, 0.3)", color: "var(--text-color)" }}>
                <Activity size={18} />
              </div>
            </div>
            <span className="metric-value">{announcements.length}</span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Active notice board posts</span>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Network Nodes</span>
              <div className="metric-icon-bg" style={{ backgroundColor: "rgba(211, 107, 57, 0.05)", color: "var(--text-secondary)" }}>
                <Network size={18} />
              </div>
            </div>
            <span className="metric-value">{graphData.nodes.length}</span>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Active graph entities</span>
          </div>
        </div>

        {/* Tab Headers */}
        <div className="tabs">
          <div className="tabs-list" style={{ justifyContent: "flex-start", marginBottom: "24px" }}>
            <button className={`tabs-trigger ${activeTab === "requests" ? "active" : ""}`} onClick={() => setActiveTab("requests")}>
              Access Requests
            </button>
            <button className={`tabs-trigger ${activeTab === "content" ? "active" : ""}`} onClick={() => setActiveTab("content")}>
              <Database size={14} style={{ marginRight: "4px" }} />
              Content Manager (CMS)
            </button>
            <button className={`tabs-trigger ${activeTab === "announcements" ? "active" : ""}`} onClick={() => setActiveTab("announcements")}>
              Announcements
            </button>
            <button className={`tabs-trigger ${activeTab === "graph" ? "active" : ""}`} onClick={() => setActiveTab("graph")}>
              <Network size={14} style={{ marginRight: "4px" }} />
              Relationship Graph
            </button>
          </div>

          {/* Access Requests Tab */}
          {activeTab === "requests" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "30px", animation: "modalEnter 0.3s ease" }}>
              <div className="card">
                <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Pending Sensitive Data Requests</h3>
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
                            <td><span className="badge badge-restricted">{req.type || "Sensitive Info"}</span></td>
                            <td style={{ color: "var(--text-secondary)" }}>{req.created_at ? new Date(req.created_at).toLocaleString() : 'N/A'}</td>
                            <td>
                              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                <button className="btn-primary" style={{ backgroundColor: "var(--secondary-color)", borderColor: "var(--secondary-color)", padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleReview(req.id, req.user_id, 'approved')}>
                                  Approve
                                </button>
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
            </div>
          )}

          {/* Content Manager CMS Tab */}
          {activeTab === "content" && (
            <div className="card" style={{ animation: "modalEnter 0.3s ease" }}>
              <h3 className="font-serif" style={{ fontSize: "1.4rem", marginBottom: "16px" }}>Villa Content Manager (CMS)</h3>
              <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
                <button className={`btn-secondary ${cmsType === "generic" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "generic" ? "var(--accent-color)" : "", color: cmsType === "generic" ? "white" : "" }} onClick={() => {setCmsType("generic"); setIsEditingCMS(false);}}>Generic Info</button>
                <button className={`btn-secondary ${cmsType === "premium" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "premium" ? "var(--accent-color)" : "", color: cmsType === "premium" ? "white" : "" }} onClick={() => {setCmsType("premium"); setIsEditingCMS(false);}}>Premium Info</button>
                <button className={`btn-secondary ${cmsType === "sensitive" ? "btn-primary" : ""}`} style={{ backgroundColor: cmsType === "sensitive" ? "var(--accent-color)" : "", color: cmsType === "sensitive" ? "white" : "" }} onClick={() => {setCmsType("sensitive"); setIsEditingCMS(false);}}>Sensitive Info</button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h4 style={{ fontStyle: "italic", textTransform: "capitalize", fontWeight: "600" }}>{cmsType} Raw Schema</h4>
                {!isEditingCMS ? (
                  <button className="btn-primary" style={{ padding: "8px 16px" }} onClick={() => setIsEditingCMS(true)}>Edit JSON</button>
                ) : (
                  <button className="btn-secondary" style={{ padding: "8px 16px" }} onClick={() => { setIsEditingCMS(false); fetchRawData(cmsType); }}>Cancel</button>
                )}
              </div>

              {!isEditingCMS ? (
                <pre style={{ width: "100%", height: "350px", overflow: "auto", padding: "16px", borderRadius: "12px", border: "1px solid var(--card-border)", background: "#fcfbf9", fontFamily: "monospace", fontSize: "0.9rem", color: "var(--text-color)" }}>
                  {cmsData}
                </pre>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Directly modify database fields in raw JSON format. Keep the brackets intact.</p>
                  <textarea
                    value={cmsData}
                    onChange={(e) => setCmsData(e.target.value)}
                    style={{ width: "100%", height: "350px", padding: "16px", borderRadius: "12px", border: "1px solid var(--accent-color)", fontFamily: "monospace", fontSize: "0.9rem", color: "var(--text-color)" }}
                  />
                  <button className="btn-primary" style={{ alignSelf: "flex-start" }} onClick={handleSaveCMS}>
                    Save Changes
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Announcements Management Tab */}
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
                    <Send size={14} />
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
                          <h4 style={{ fontWeight: "700" }}>{a.title}</h4>
                          <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{new Date(a.createdAt).toLocaleString()}</span>
                          <p style={{ marginTop: "8px", fontSize: "0.95rem", color: "var(--text-color)" }}>{a.content}</p>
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

              <div style={{ border: "1px solid var(--card-border)", borderRadius: "12px", overflow: "hidden", display: "flex", justifyContent: "center", background: "#fcfbf9" }}>
                {graphData.nodes.length > 0 ? (
                  <ForceGraph2D
                    graphData={graphData}
                    nodeAutoColorBy="label"
                    nodeLabel={node => `ID: ${node.properties?.id || 'N/A'}\nEmail: ${node.properties?.email || 'N/A'}\nPhone: ${node.properties?.phone || 'N/A'}`}
                    nodeCanvasObject={(node, ctx, globalScale) => {
                      const label = node.properties?.name || node.properties?.id || node.label;
                      const fontSize = 13 / globalScale;
                      ctx.font = `${fontSize}px Sans-Serif`;
                      
                      // Draw node circle
                      ctx.beginPath();
                      ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
                      ctx.fillStyle = node.color || 'var(--accent-color)';
                      ctx.fill();

                      // Label text
                      ctx.textAlign = 'center';
                      ctx.textBaseline = 'top';
                      ctx.fillStyle = '#382c26';
                      ctx.fillText(label, node.x, node.y + 8);
                    }}
                    linkLabel="label"
                    linkDirectionalArrowLength={3.5}
                    linkDirectionalArrowRelPos={1}
                    width={900}
                    height={500}
                  />
                ) : (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--text-secondary)" }}>
                    No Neo4j relation data available.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
