// -------------------- src/components/MapView.jsx --------------------
import React, { useRef } from "react";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import TowerMarker from "./TowerMarker.jsx";
import LinkLine from "./LinkLine.jsx";

function MapClickHandler({ mode, onAddTower }) {
  useMapEvents({
    click(e) {
      if (mode === "place") {
        onAddTower(e.latlng);
      }
    },
  });
  return null;
}

export default function MapView({ mode, towers, setTowers, links, setLinks, selected, setSelected, highlightedTowerId }) {
  const linkingFromRef = useRef(null);

  function uid(prefix = "id") {
    return prefix + "_" + Math.random().toString(36).slice(2, 9);
  }

  function addTower(latlng) {
    const id = uid("T");
    setTowers(prev => [...prev, { id, latlng, freqGHz: 5.0 }]);
  }

  function tryCompleteLink(toId) {
    const fromId = linkingFromRef.current || (selected?.type === "link-start" ? selected.id : null);
    if (!fromId || fromId === toId) {
      linkingFromRef.current = null;
      setSelected(null);
      return;
    }

    const fromTower = towers.find(t => t.id === fromId);
    const toTower = towers.find(t => t.id === toId);

    if (fromTower.freqGHz !== toTower.freqGHz) {
      alert("Frequencies do not match. Cannot create link.");
      linkingFromRef.current = null;
      setSelected(null);
      return;
    }

    const linkId = `L_${fromId}_${toId}`;
    setLinks(prev => [...prev, { id: linkId, aId: fromId, bId: toId }]);
    linkingFromRef.current = null;
    setSelected(null);
  }

  return (
    <MapContainer center={[20, 77]} zoom={5} style={{ height: "100%", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Handle map clicks to add towers */}
      <MapClickHandler mode={mode} onAddTower={addTower} />

      {towers.map(t => (
        <TowerMarker
          key={t.id}
          tower={t}
          highlighted={selected?.id === t.id || highlightedTowerId === t.id}
          onClick={() => {
            if (selected?.type === "link-start") {
              tryCompleteLink(t.id);
            } else {
              setSelected({ type: "tower", id: t.id });
            }
          }}
        />
      ))}

      {links.map(l => (
        <LinkLine key={l.id} link={l} towers={towers} selected={selected} setSelected={setSelected} />
      ))}
    </MapContainer>
  );
}