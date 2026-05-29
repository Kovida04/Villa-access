import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser, loginUser, getVendorCategories } from "../services/api";

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ 
    name: "", 
    phone: "", 
    email: "", 
    role: "user", 
    password: "", 
    category: "", 
    otherCategory: "" 
  });
  const navigate = useNavigate();
  const [categories, setCategories] = useState(["Electrical", "Plumbing", "HVAC", "Interiors", "Security", "Other"]);

  useEffect(() => {
    getVendorCategories()
      .then(res => {
        if (res.data && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(err => console.error("Error fetching vendor categories:", err));
  }, []);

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
        const res = await registerUser({ ...formData, category: formData.role === 'vendor' ? finalCategory : null });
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

  return (
    <div className="page-container auth-container">
      <div className="auth-card">
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          {isLogin ? "Sign In" : "Register"}
        </h2>
        
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px", gap: "10px" }}>
          <button type="button" className={isLogin ? "btn-primary" : "btn-secondary"} onClick={() => setIsLogin(true)}>Login</button>
          <button type="button" className={!isLogin ? "btn-primary" : "btn-secondary"} onClick={() => setIsLogin(false)}>Register</button>
        </div>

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
          <div className="form-group">
            <select 
              className="form-control"
              value={formData.role} 
              onChange={e => setFormData({ ...formData, role: e.target.value })}
            >
              {isLogin ? (
                <>
                  <option value="user">User</option>
                  <option value="family">Family Member</option>
                  <option value="vendor">Vendor</option>
                  <option value="admin">Admin</option>
                </>
              ) : (
                <>
                  <option value="user">User</option>
                  <option value="family">Family Member</option>
                  <option value="vendor">Vendor</option>
                </>
              )}
            </select>
          </div>
          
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

          <button type="submit" className="btn-primary form-submit">Continue</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
