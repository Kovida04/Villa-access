import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./components/Login";
import RequestAccess from "./components/RequestAccess";
import VillaInfo from "./pages/VillaInfo";
import FloorLayout from "./pages/FloorLayout";
import FAQ from "./pages/FAQ";
import Vendors from "./pages/Vendors";

function App() {
  return (
    <Router>
      <div>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/request-access" element={<RequestAccess />} />
          <Route path="/villa" element={<VillaInfo />} />
          <Route path="/layout" element={<FloorLayout />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/vendors" element={<Vendors />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
