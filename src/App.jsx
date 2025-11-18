import React, { useState, useEffect } from "react";
import MapView from "./components/MapView";
import UIControls from "./components/UIControls";

export default function App() {
  const [towers, setTowers] = useState([]);
  const [links, setLinks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("place");

  useEffect(() => {
    if (towers.length === 0) {
      setTowers([
        { id: "T-DEL", latlng: { lat: 28.7041, lng: 77.1025 }, freqGHz: 5.0 },
        { id: "T-MUM", latlng: { lat: 19.076, lng: 72.8777 }, freqGHz: 5.0 },
      ]);
    }
  }, []);

  return (
    <div className="app-container" style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      
      {/* Header / Navigation */}
      <header style={{
        background: "#111827",
        color: "#e6eef6",
        padding: "12px 16px",
        fontWeight: 700,
        fontSize: 28,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.1)"
      }}>
        <div>RF Link Planner</div>
        <nav style={{
        background: "#111827",
        color: "#e6eef6",
        padding: "12px 16px",
        fontWeight: 500,
        fontSize: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        
      }}>
          <ul style={{ display: "flex", gap: 40, listStyle: "none", margin: 0, paddingRight: 30 }}>
            <li style={{ cursor: "pointer" }}>About</li>
            <li style={{ cursor: "pointer" }}>Contact</li>
            <li style={{ cursor: "pointer" }}>Order</li>
            <li style={{ cursor: "pointer" }}>Calculator</li>
          </ul>
        </nav>
      </header>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <div className="panel" style={{ width: 320, overflowY: "auto", padding: 12 }}>
          <h1 style={{ fontSize: 20 }}>Dashboard</h1>

          <div className="controls">
            <div className="small">Click map to place towers. Select mode to edit/link.</div>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button
                className={`btn ${mode !== "place" ? "ghost" : ""}`}
                onClick={() => setMode("place")}
              >
                Place Tower
              </button>
              <button
                className={`btn ${mode !== "select" ? "ghost" : ""}`}
                onClick={() => setMode("select")}
              >
                Select / Edit
              </button>
            </div>
          </div>

          <UIControls
            towers={towers}
            setTowers={setTowers}
            links={links}
            setLinks={setLinks}
            selected={selected}
            setSelected={setSelected}
          />
        </div>

        <div id="map" className="panel" style={{ flex: 1 }}>
          <MapView
            mode={mode}
            towers={towers}
            setTowers={setTowers}
            links={links}
            setLinks={setLinks}
            selected={selected}
            setSelected={setSelected}
          />
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: "#111827",
        color: "#e6eef6",
        padding: "8px 16px",
        fontWeight: 500,
        fontSize: 14,
        textAlign: "center",
        borderTop: "1px solid rgba(255,255,255,0.1)"
      }}>
        © 2025 RF Link Planner • All Rights Reserved
      </footer>
    </div>
  );
}
