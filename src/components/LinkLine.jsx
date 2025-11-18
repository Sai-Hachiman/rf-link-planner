import React from "react";
import { Polyline, Tooltip } from "react-leaflet";
import { haversineDistance } from "../utils/geometry";


export default function LinkLine({ link, towers, onClick }) {
const a = towers.find((t) => t.id === link.aId);
const b = towers.find((t) => t.id === link.bId);
if (!a || !b) return null;
const positions = [a.latlng, b.latlng];
const d = haversineDistance(a.latlng, b.latlng);
return (
<Polyline positions={positions} pathOptions={{ color: "#7dd3fc", weight: 3 }} eventHandlers={{ click: onClick }}>
<Tooltip>{`${a.id} ↔ ${b.id} · ${(d/1000).toFixed(2)} km · ${a.freqGHz} GHz`}</Tooltip>
</Polyline>
);
}