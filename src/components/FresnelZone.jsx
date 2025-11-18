import React, { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { fresnelRadius } from "../utils/fresnel";
import { bearingBetween } from "../utils/geometry";
import { fetchElevationProfile } from "../utils/elevation";

function destinationPoint(lat, lon, bearingDeg, distanceMeters) {
  const R = 6371000;
  const φ1 = (lat * Math.PI) / 180;
  const λ1 = (lon * Math.PI) / 180;
  const θ = (bearingDeg * Math.PI) / 180;
  const δ = distanceMeters / R;
  const sinφ1 = Math.sin(φ1), cosφ1 = Math.cos(φ1);
  const sinδ = Math.sin(δ), cosδ = Math.cos(δ);
  const sinφ2 = sinφ1 * cosδ + cosφ1 * sinδ * Math.cos(θ);
  const φ2 = Math.asin(sinφ2);
  const y = Math.sin(θ) * sinδ * cosφ1;
  const x = cosδ - sinφ1 * sinφ2;
  const λ2 = λ1 + Math.atan2(y, x);
  return { lat: (φ2 * 180) / Math.PI, lng: (λ2 * 180) / Math.PI };
}

export default function FresnelZone({ a, b, distance_m, center }) {
  const map = useMap();

  useEffect(() => {
    if (!a || !b) return;

    const freqHz = a.freqGHz * 1e9;
    const c = 3e8;
    const lambda = c / freqHz;

    const rmax = fresnelRadius(lambda, distance_m / 2, distance_m / 2);
    const majorHalf = distance_m / 2;
    const minor = rmax;
    const rotation = bearingBetween(a.latlng, b.latlng);

    // Layer group to manage ellipse
    const layerGroup = L.layerGroup().addTo(map);

    function drawEllipse() {
      layerGroup.clearLayers();
      const N = 64;
      const latlngs = [];
      for (let i = 0; i < N; i++) {
        const theta = (i / N) * 2 * Math.PI;
        const x = majorHalf * Math.cos(theta);
        const y = minor * Math.sin(theta);
        const p1 = destinationPoint(center.lat, center.lng, rotation, x);
        const p2 = destinationPoint(p1.lat, p1.lng, rotation + 90, y);
        latlngs.push([p2.lat, p2.lng]);
      }
      const poly = L.polygon(latlngs, {
        color: "rgba(6,182,212,0.36)",
        fillColor: "rgba(6,182,212,0.12)",
        weight: 1.2
      });
      layerGroup.addLayer(poly);
    }

    drawEllipse();

    // Fetch elevation profile (optional)
    (async () => {
      try {
        const profile = await fetchElevationProfile(a.latlng, b.latlng, 9);
        const elevs = profile.map((p) => p.elevation || 0);
        const minE = Math.min(...elevs);
        const maxE = Math.max(...elevs);
        console.log("Elevation samples: min", minE, "max", maxE);
      } catch (e) {
        console.warn("Elevation fetch failed", e);
      }
    })();

    // Redraw on map move/zoom
    map.on("moveend", drawEllipse);

    return () => {
      layerGroup.clearLayers();
      map.off("moveend", drawEllipse);
    };
  }, [map, a, b, distance_m, center]);

  return null;
}
