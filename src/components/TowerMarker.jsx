import React from "react";
import { CircleMarker, Tooltip } from "react-leaflet";

export default function TowerMarker({ tower, onClick, highlighted }) {
  return (
    <CircleMarker 
      center={tower.latlng} 
      radius={highlighted ? 12 : 8} 
      pathOptions={{ color: highlighted ? "#facc15" : "#00171f", fillColor: highlighted ? "#facc15" : "#06b6d4", fillOpacity: 1, weight: 1.5 }}
      eventHandlers={{ click: onClick }}
    >
      <Tooltip direction="top">{`${tower.id} — ${tower.freqGHz} GHz`}</Tooltip>
    </CircleMarker>
  );
}
