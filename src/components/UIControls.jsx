// -------------------- src/components/UIControls.jsx --------------------
import React, { useState, useRef } from "react";

export default function UIControls({ towers, setTowers, links, setLinks, selected, setSelected, setHighlightedTowerId }) {
  const [editingFreq, setEditingFreq] = useState({});
  const [linkDetail, setLinkDetail] = useState(null);
  const [linkColor, setLinkColor] = useState({});
  const [linkLabel, setLinkLabel] = useState({});

  const dialogRef = useRef(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  function selectTower(id) {
    setSelected({ type: "tower", id });
  }

  function removeTower(id) {
    if (!confirm("Remove tower " + id + "?")) return;
    setTowers(prev => prev.filter(t => t.id !== id));
    setLinks(prev => prev.filter(l => l.aId !== id && l.bId !== id));
    if (selected && selected.type === "tower" && selected.id === id) setSelected(null);
  }

  function removeLink(id) {
    if (!confirm("Remove link " + id + "?")) return;
    setLinks(prev => prev.filter(l => l.id !== id));
    if (selected && selected.type === "link" && selected.id === id) setSelected(null);
  }

  function updateFreq(id, val) {
    setTowers(prev => prev.map(t => t.id === id ? { ...t, freqGHz: Number(val) } : t));
  }

  function startLinking(towerId) {
    setSelected({ type: "link-start", id: towerId });
    alert(`Link started from ${towerId}. Click another tower to complete the link.`);
  }

  function showLinkDetails(link) {
    const a = towers.find(t => t.id === link.aId);
    const b = towers.find(t => t.id === link.bId);
    const distance = Math.sqrt(Math.pow(a.latlng.lat - b.latlng.lat, 2) + Math.pow(a.latlng.lng - b.latlng.lng, 2)) * 111000;
    setLinkDetail({ link, a, b, distance });
  }

  function closeLinkDialog() {
    setLinkDetail(null);
  }

  function handleMouseDown(e) {
    if (!dialogRef.current) return;
    offsetRef.current = { x: e.clientX - dialogRef.current.offsetLeft, y: e.clientY - dialogRef.current.offsetTop };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }

  function handleMouseMove(e) {
    if (!dialogRef.current) return;
    dialogRef.current.style.left = `${e.clientX - offsetRef.current.x}px`;
    dialogRef.current.style.top = `${e.clientY - offsetRef.current.y}px`;
  }

  function handleMouseUp() {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }

  const cardStyle = {
    padding: 12,
    borderRadius: 12,
    background: "rgba(255,255,255,0.04)",
    boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    gap: 4,
    transition: "transform 0.2s, background 0.2s, box-shadow 0.2s",
    cursor: 'pointer',
  };

  const hoverStyle = {
    transform: 'translateY(-2px)',
    background: 'rgba(255,255,255,0.06)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.3)'
  };

  return (
    <div style={{ marginTop: 12 }}>
      {/* Towers List */}
      <div className="sidebar-title">Towers ({towers.length})</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {towers.map(t => (
          <div key={t.id} style={cardStyle} className="tower-card"
            onMouseEnter={() => setHighlightedTowerId(t.id)}
            onMouseLeave={() => setHighlightedTowerId(null)}
            onMouseOver={e => Object.assign(e.currentTarget.style, hoverStyle)}
            onMouseOut={e => Object.assign(e.currentTarget.style, cardStyle)}
          >
            <div style={{ fontWeight: 700, fontSize: 14 }}>{t.id}</div>
            <div className="meta">Lat: {t.latlng.lat.toFixed(4)}</div>
            <div className="meta">Lng: {t.latlng.lng.toFixed(4)}</div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <label className="meta" style={{ minWidth: 60 }}>Freq (GHz):</label>
              <input type="number" step="0.1" value={editingFreq[t.id] ?? t.freqGHz}
                onChange={e => setEditingFreq(prev => ({ ...prev, [t.id]: e.target.value }))}
                onBlur={e => { updateFreq(t.id, e.target.value); setEditingFreq(prev => ({ ...prev, [t.id]: undefined })); }}
                style={{ width: 60, padding: 4, borderRadius: 6, border: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.02)", color: "#e6eef6" }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <button className="btn ghost" onClick={() => selectTower(t.id)}>Select</button>
              <button className="btn ghost" onClick={() => removeTower(t.id)}>Remove</button>
              {selected?.type === "tower" && selected.id === t.id && <button className="btn ghost" onClick={() => startLinking(t.id)}>Start Link</button>}
            </div>
          </div>
        ))}
      </div>

      {/* Links List */}
      <div style={{ marginTop: 20 }}>
        <div className="sidebar-title">Links ({links.length})</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {links.map(l => {
            const a = towers.find(t => t.id === l.aId);
            const b = towers.find(t => t.id === l.bId);
            return (
              <div key={l.id} style={cardStyle} className="link-card"
                onMouseOver={e => Object.assign(e.currentTarget.style, hoverStyle)}
                onMouseOut={e => Object.assign(e.currentTarget.style, cardStyle)}
              >
                <div style={{ fontWeight: 700, fontSize: 14 }}>{l.id}</div>
                <div className="meta" onClick={() => showLinkDetails(l)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>{a?.id} ↔ {b?.id}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <button className="btn ghost" onClick={() => removeLink(l.id)}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="small">
       RF Link Planner, Click link name to view more details.
      </div>

      {/* Draggable Popup dialog for link details */}
      {linkDetail && (
        <div ref={dialogRef} onMouseDown={handleMouseDown} style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.85)', color: '#fff', padding: 20, borderRadius: 12, zIndex: 1000, width: 300, cursor: 'move' }}>
          <h3>Link Details: {linkDetail.link.id}</h3>
          <p><strong>Tower A:</strong> {linkDetail.a.id}</p>
          <p>Lat: {linkDetail.a.latlng.lat.toFixed(4)}, Lng: {linkDetail.a.latlng.lng.toFixed(4)}</p>
          <p>Freq: {linkDetail.a.freqGHz} GHz</p>
          <hr />
          <p><strong>Tower B:</strong> {linkDetail.b.id}</p>
          <p>Lat: {linkDetail.b.latlng.lat.toFixed(4)}, Lng: {linkDetail.b.latlng.lng.toFixed(4)}</p>
          <p>Freq: {linkDetail.b.freqGHz} GHz</p>
          <hr />
          <p><strong>Distance:</strong> {linkDetail.distance.toFixed(0)} m</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label>Link Label:</label>
            <input type="text" value={linkLabel[linkDetail.link.id] || ''} onChange={e => setLinkLabel(prev => ({ ...prev, [linkDetail.link.id]: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button className="btn ghost" onClick={closeLinkDialog}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}