import React, { useState } from "react";
import { requestAccess } from "../services/api";

function RequestAccess() {
  const [userId, setUserId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await requestAccess({ userId });
      alert(res.data.message);
    } catch (err) {
      alert("Error requesting access");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Request Access to Villa</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", maxWidth: "300px", gap: "10px" }}>
        <input 
          type="number" 
          placeholder="User ID" 
          value={userId} 
          onChange={e => setUserId(e.target.value)} 
          required 
        />
        <button type="submit">Request</button>
      </form>
    </div>
  );
}

export default RequestAccess;
