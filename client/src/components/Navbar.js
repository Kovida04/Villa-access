import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Menu, X, Home, BookOpen, Map, Users, Info, Shield, LogOut 
} from "lucide-react";

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const userId = localStorage.getItem("userId");
  const name = localStorage.getItem("name");
  const role = localStorage.getItem("role");
  const isLoggedIn = !!userId;

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    alert("You have signed out.");
    navigate("/");
    setMobileOpen(false);
  };

  const getRoleColorClass = (userRole) => {
    switch (userRole) {
      case "admin":
        return "badge-restricted"; // Red-purple style
      case "family":
        return "badge-pending"; // Amber style
      case "vendor":
        return "badge-verified"; // Green style
      default:
        return "";
    }
  };

  const navLinks = [
    { href: "/", label: "Welcome", icon: Home },
    { href: "/villa", label: "Villa Info", icon: Info },
    { href: "/layout", label: "Layout", icon: Map },
    { href: "/faq", label: "FAQ", icon: BookOpen },
  ];

  if (isLoggedIn) {
    navLinks.push({ href: "/vendors", label: "Vendors", icon: Users });
  }

  if (role === "admin") {
    navLinks.push({ href: "/admin", label: "Admin", icon: Shield });
  } else if (isLoggedIn) {
    navLinks.push({ href: "/dashboard", label: "Dashboard", icon: Shield });
  }

  const isLinkActive = (path) => {
    return location.pathname === path;
  };

  if (location.pathname === "/admin" || location.pathname === "/dashboard" || location.pathname === "/login") {
    return null;
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        Serene Palms
      </Link>

      {/* Desktop Navigation */}
      <div className="nav-links" style={{ display: "flex", alignItems: "center" }}>
        <div className="hidden-mobile" style={{ display: "flex", gap: "10px" }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`nav-link ${isLinkActive(link.href) ? "active" : ""}`}
            >
              <link.icon size={16} />
              {link.label}
            </Link>
          ))}
        </div>

        <div style={{ marginLeft: "20px", paddingLeft: "20px", borderLeft: "1px solid var(--card-border)", display: "flex", alignItems: "center", gap: "16px" }}>
          {isLoggedIn ? (
            <>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: "600" }}>{name}</span>
                <span className={`badge ${getRoleColorClass(role)}`} style={{ fontSize: "0.7rem", padding: "2px 6px", marginTop: "2px" }}>
                  {role}
                </span>
              </div>
              <button 
                onClick={handleLogout} 
                className="btn-secondary" 
                style={{ padding: "6px 12px", borderRadius: "12px", fontSize: "0.85rem" }}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" state={{ isLogin: true }} className="nav-link" style={{ fontWeight: "600" }}>
                Sign In
              </Link>
              <Link to="/login" state={{ isLogin: false }} className="btn-primary" style={{ padding: "8px 16px", borderRadius: "12px", fontSize: "0.85rem" }}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
}

export default Navbar;
