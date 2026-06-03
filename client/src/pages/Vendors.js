import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVendorsList, getMyVendorContacts, requestVendorContact } from "../services/api";
import { CheckCircle2, Clock, Phone, Mail, UserPlus, LogIn, Filter } from "lucide-react";

function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [myContacts, setMyContacts] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");
  const isLoggedIn = !!userId;

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    fetchData();
  }, [userId, isLoggedIn]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const vendorRes = await getVendorsList();
      setVendors(vendorRes.data || []);

      if (isLoggedIn) {
        const contactRes = await getMyVendorContacts(userId);
        setMyContacts(contactRes.data || []);
      }
    } catch (err) {
      console.error("Error fetching vendor data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestContact = async (vendorId) => {
    try {
      await requestVendorContact(vendorId);
      alert("Contact request sent successfully! Awaiting owner review.");
      fetchData(); // reload
    } catch (err) {
      alert("Error sending contact request: " + (err.response?.data?.error || err.message));
    }
  };

  // Get status of contact with this vendor
  const getContactStatus = (vendorId) => {
    const contact = myContacts.find((c) => c.vendor_id === vendorId);
    if (!contact) return null;
    return contact.status; // 'pending' or 'approved'
  };

  const getContactInfo = (vendorId) => {
    return myContacts.find((c) => c.vendor_id === vendorId);
  };

  // Categories list
  const categories = ["All", ...new Set(vendors.map((v) => v.category))];

  const filteredVendors = categoryFilter === "All"
    ? vendors
    : vendors.filter((v) => v.category === categoryFilter);

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "12px" }}>Vendor Directory</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", marginBottom: "28px" }}>
            The craftsmen, engineers, and specialists who brought Serene Palms to life.
          </p>

          {/* Filter Bar */}
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap", marginBottom: "30px" }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`btn-secondary`}
                style={{
                  padding: "8px 16px",
                  borderRadius: "20px",
                  fontSize: "0.85rem",
                  backgroundColor: categoryFilter === cat ? "var(--accent-color)" : "transparent",
                  color: categoryFilter === cat ? "white" : "var(--text-color)",
                  borderColor: categoryFilter === cat ? "var(--accent-color)" : "var(--card-border)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
            Loading vendor directory...
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
            No vendors found in this category.
          </div>
        ) : (
          <div className="grid-3">
            {filteredVendors.map((vendor) => {
              const status = getContactStatus(vendor.id || vendor._id);
              const contactDetails = getContactInfo(vendor.id || vendor._id);

              return (
                <div key={vendor.id || vendor._id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                      <span className="badge" style={{ backgroundColor: "rgba(211, 107, 57, 0.1)", color: "var(--accent-color)" }}>
                        {vendor.category}
                      </span>
                      
                      {isLoggedIn && status === "approved" && (
                        <span className="badge badge-verified">
                          <CheckCircle2 size={12} style={{ marginRight: "4px" }} /> Verified
                        </span>
                      )}
                      {isLoggedIn && status === "pending" && (
                        <span className="badge badge-pending">
                          <Clock size={12} style={{ marginRight: "4px" }} /> Pending
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif" style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "8px", color: "var(--text-color)" }}>
                      {vendor.name}
                    </h3>
                    
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "20px", minHeight: "60px" }}>
                      {vendor.scope || "No scope specified"}
                    </p>
                  </div>

                  <div style={{ borderTop: "1px solid rgba(227, 218, 201, 0.4)", paddingTop: "16px", marginTop: "16px" }}>
                    {!isLoggedIn ? (
                      <button
                        onClick={() => navigate("/login")}
                        className="btn-secondary"
                        style={{ width: "100%", justifyContent: "center" }}
                      >
                        <LogIn size={16} />
                        Sign in to contact
                      </button>
                    ) : status === "approved" ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}>
                          <Phone size={14} style={{ color: "var(--accent-color)" }} />
                          <span>{contactDetails?.phone || vendor.phone || "N/A"}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}>
                          <Mail size={14} style={{ color: "var(--accent-color)" }} />
                          <span style={{ wordBreak: "break-all" }}>{contactDetails?.email || vendor.email || "N/A"}</span>
                        </div>
                      </div>
                    ) : status === "pending" ? (
                      <button
                        className="btn-secondary"
                        disabled
                        style={{ width: "100%", justifyContent: "center", opacity: 0.7, cursor: "not-allowed" }}
                      >
                        <Clock size={16} />
                        Awaiting Approval
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRequestContact(vendor.id || vendor._id)}
                        className="btn-primary"
                        style={{ width: "100%", justifyContent: "center" }}
                      >
                        <UserPlus size={16} />
                        Request Contact
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Vendors;
