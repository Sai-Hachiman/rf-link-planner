export async function fetchElevationProfile(pA, pB, samples = 9) {
const pts = [];
for (let i = 0; i < samples; i++) {
const t = i / (samples - 1);
const lat = pA.lat + (pB.lat - pA.lat) * t;
const lng = pA.lng + (pB.lng - pA.lng) * t;
pts.push({ latitude: lat, longitude: lng });
}
const locs = pts.map((p) => `${p.latitude},${p.longitude}`).join("|");
const url = "https://api.open-elevation.com/api/v1/lookup?locations=" + encodeURIComponent(locs);
try {
const res = await fetch(url);
if (!res.ok) throw new Error("Elevation API error");
const data = await res.json();
return data.results.map((r) => ({ latitude: r.latitude, longitude: r.longitude, elevation: r.elevation || 0 }));
} catch (err) {
console.warn("Elevation fetch failed — using zeros", err);
return pts.map((p) => ({ ...p, elevation: 0 }));
}
}