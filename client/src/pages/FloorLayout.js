import React from "react";
import { Shield } from "lucide-react";

function FloorLayout() {
  const userId = localStorage.getItem("userId");
  const isLoggedIn = !!userId;

  return (
    <div className="page-container">
      <div className="content-wrapper" style={{ maxWidth: "900px" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 className="font-serif" style={{ fontSize: "2.5rem", marginBottom: "12px" }}>Floor Layout</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>Explore the spatial flow of Serene Palms.</p>
        </div>

        <div className="floorplan-container">
          <h2 className="floorplan-title">
            <span className="floorplan-badge">G</span>
            Ground Floor (Common Areas)
          </h2>
          <div className="floorplan-grid">
            {/* Row 1 */}
            <div className="floorplan-room garden" style={{ gridColumn: "span 3", gridRow: "span 1" }}>
              Front Garden & Porch
            </div>
            
            {/* Row 2 */}
            <div className="floorplan-room" style={{ gridColumn: "span 2" }}>
              Grand Living Room
            </div>
            <div className="floorplan-room">
              Dining
            </div>

            {/* Row 3 */}
            <div className="floorplan-room">
              Kitchen
            </div>
            <div className="floorplan-room" style={{ gridColumn: "span 2" }}>
              Guest Suite
            </div>
          </div>
        </div>

        {isLoggedIn ? (
          <div className="floorplan-container" style={{ animation: "modalEnter 0.4s ease" }}>
            <h2 className="floorplan-title">
              <span className="floorplan-badge">1</span>
              First Floor (Private Quarters)
            </h2>
            <div className="floorplan-grid" style={{ gridTemplateRows: "repeat(2, 1fr)" }}>
              {/* Row 1 */}
              <div className="floorplan-room master" style={{ gridColumn: "span 2" }}>
                Master Bedroom
              </div>
              <div className="floorplan-room" style={{ gridRow: "span 2" }}>
                Family Lounge & Theater
              </div>

              {/* Row 2 */}
              <div className="floorplan-room">
                Study
              </div>
              <div className="floorplan-room">
                Bedroom 2
              </div>
            </div>
          </div>
        ) : (
          <div className="restricted-placeholder" style={{ margin: "40px auto 0 auto", width: "100%" }}>
            <div className="card-icon-container" style={{ backgroundColor: "rgba(192, 88, 80, 0.1)", color: "var(--destructive)" }}>
              <Shield size={28} />
            </div>
            <h3>Private Quarters Restricted</h3>
            <p>The first floor layout is restricted to registered guests and family.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FloorLayout;
