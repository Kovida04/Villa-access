import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { registerUser, loginUser, getVendorCategories, getRoles, forgotPassword } from "../services/api";
import { ArrowLeft } from "lucide-react";

function Login() {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.state?.isLogin !== false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [formData, setFormData] = useState({ 
    name: "", 
    phone: "", 
    email: "", 
    role: "user", 
    password: "", 
    category: "", 
    otherCategory: "",
    isNamePrivate: false,
    isEmailPrivate: false,
    isPhonePrivate: false
  });
  const navigate = useNavigate();
  const [categories, setCategories] = useState(["Electrical", "Plumbing", "HVAC", "Interiors", "Security", "Other"]);
  const [roles, setRoles] = useState(["admin", "user", "family", "vendor", "visitors", "guests", "relatives"]);

  useEffect(() => {
    getVendorCategories()
      .then(res => {
        if (res.data && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(err => console.error("Error fetching vendor categories:", err));

    getRoles()
      .then(res => {
        if (res.data && Array.isArray(res.data)) {
          setRoles(res.data.map(r => r.name));
        }
      })
  }, []);

  useEffect(() => {
    if (location.state && typeof location.state.isLogin === 'boolean') {
      setIsLogin(location.state.isLogin);
      setIsForgotPassword(false);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        const res = await loginUser({ email: formData.email, password: formData.password });
        localStorage.setItem("userId", res.data.id);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("name", res.data.name);
        alert(`Welcome back, ${res.data.name}`);
        navigate(res.data.role === "admin" ? "/admin" : "/dashboard");
      } else {
        const finalCategory = formData.category === "Other" ? formData.otherCategory : formData.category;
        const res = await registerUser({ 
          ...formData, 
          category: formData.role === 'vendor' ? finalCategory : null,
          isNamePrivate: formData.role === 'vendor' ? formData.isNamePrivate : false,
          isEmailPrivate: formData.role === 'vendor' ? formData.isEmailPrivate : false,
          isPhonePrivate: formData.role === 'vendor' ? formData.isPhonePrivate : false
        });
        localStorage.setItem("userId", res.data.id);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("name", res.data.name);
        alert(`User registered: ${res.data.name}`);
        navigate("/dashboard");
      }
    } catch (err) {
      alert("Error processing request: " + (err.response?.data?.error || err.message));
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      alert("Please enter your email in the email field first.");
      return;
    }
    try {
      await forgotPassword(formData.email);
      alert("Forgot password request sent to admin! The administrator will review it.");
      setIsForgotPassword(false);
    } catch (error) {
      alert("Error: " + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="page-container auth-container" style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
      {/* Back to Home Button/Arrow */}
      <button
        type="button"
        onClick={() => navigate("/")}
        style={{
          position: "absolute",
          top: "24px",
          left: "24px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "rgba(255, 255, 255, 0.9)",
          border: "1px solid var(--card-border)",
          padding: "8px 16px",
          borderRadius: "20px",
          color: "var(--text-color)",
          cursor: "pointer",
          fontSize: "0.9rem",
          fontWeight: "600",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
          transition: "all 0.2s ease",
          zIndex: 10
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = "var(--accent-color)";
          e.currentTarget.style.borderColor = "var(--accent-color)";
          e.currentTarget.style.transform = "translateX(-4px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = "var(--text-color)";
          e.currentTarget.style.borderColor = "var(--card-border)";
          e.currentTarget.style.transform = "translateX(0)";
        }}
      >
        <ArrowLeft size={16} />
        Back to Home
      </button>

      <div className="auth-card">
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          {isForgotPassword ? "Reset Password" : isLogin ? "Sign In" : "Register"}
        </h2>
        
        {!isForgotPassword && (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px", gap: "10px" }}>
            <button type="button" className={isLogin ? "btn-primary" : "btn-secondary"} onClick={() => setIsLogin(true)}>Login</button>
            <button type="button" className={!isLogin ? "btn-primary" : "btn-secondary"} onClick={() => setIsLogin(false)}>Register</button>
          </div>
        )}

        {isForgotPassword ? (
          <form onSubmit={e => { e.preventDefault(); handleForgotPassword(); }}>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "20px", textAlign: "center" }}>
              Enter your registered email address below, and we will request the administrator to reset your password.
            </p>
            <div className="form-group">
              <input 
                type="email" 
                className="form-control"
                placeholder="Email Address" 
                value={formData.email} 
                onChange={e => setFormData({ ...formData, email: e.target.value })} 
                required 
              />
            </div>
            <button type="submit" className="btn-primary form-submit" style={{ width: "100%" }}>Send Reset Request</button>
            <button 
              type="button" 
              className="btn-secondary" 
              style={{ width: "100%", marginTop: "10px" }}
              onClick={() => setIsForgotPassword(false)}
            >
              Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Full Name" 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  required={!isLogin} 
                />
              </div>
            )}
            {!isLogin && (
              <div className="form-group">
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Phone Number" 
                  value={formData.phone} 
                  onChange={e => setFormData({ ...formData, phone: e.target.value })} 
                  required={!isLogin} 
                />
              </div>
            )}
            <div className="form-group">
              <input 
                type="email" 
                className="form-control"
                placeholder="Email Address" 
                value={formData.email} 
                onChange={e => setFormData({ ...formData, email: e.target.value })} 
                required 
              />
            </div>
            <div className="form-group">
              <input 
                type="password" 
                className="form-control"
                placeholder="Password" 
                value={formData.password} 
                onChange={e => setFormData({ ...formData, password: e.target.value })} 
                required 
              />
            </div>
            
            {!isLogin && (
              <div className="form-group">
                <select 
                  className="form-control"
                  value={formData.role} 
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  {roles.filter(r => r !== "admin").map(r => (
                    <option key={r} value={r}>
                      {r === "family" ? "Family Member" : r.charAt(0).toUpperCase() + r.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            {!isLogin && formData.role === "vendor" && (
              <div className="form-group">
                <select 
                  className="form-control"
                  value={formData.category} 
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="" disabled>Select Vendor Category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}

            {!isLogin && formData.role === "vendor" && formData.category === "Other" && (
              <div className="form-group">
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Specify Category" 
                  value={formData.otherCategory} 
                  onChange={e => setFormData({ ...formData, otherCategory: e.target.value })} 
                  required 
                />
              </div>
            )}

            {!isLogin && formData.role === "vendor" && (
              <div style={{ margin: "15px 0", display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-secondary)" }}>Privacy Settings</span>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={formData.isNamePrivate} 
                    onChange={e => setFormData({ ...formData, isNamePrivate: e.target.checked })} 
                  />
                  Keep Name Private
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={formData.isEmailPrivate} 
                    onChange={e => setFormData({ ...formData, isEmailPrivate: e.target.checked })} 
                  />
                  Keep Email Private
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-color)" }}>
                  <input 
                    type="checkbox" 
                    checked={formData.isPhonePrivate} 
                    onChange={e => setFormData({ ...formData, isPhonePrivate: e.target.checked })} 
                  />
                  Keep Phone Number Private
                </label>
              </div>
            )}

            <button type="submit" className="btn-primary form-submit">Continue</button>
            
            {isLogin && (
              <div style={{ textAlign: "center", marginTop: "15px" }}>
                <span 
                  style={{ color: "var(--accent-color)", cursor: "pointer", fontSize: "0.9rem", textDecoration: "underline" }}
                  onClick={() => setIsForgotPassword(true)}
                >
                  Forgot Password?
                </span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
