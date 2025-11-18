import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

export default function ElevationChart({ profile, onClose }) {
  if (!profile) return null;

  const distances = profile.map((p) => p.dist);
  const elevations = profile.map((p) => p.ele);

  const data = {
    labels: distances,
    datasets: [
      {
        label: "Elevation (m)",
        data: elevations,
        fill: false,
        borderWidth: 2,
        tension: 0.2,
      }
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { title: { display: true, text: "Distance (km)" } },
      y: { title: { display: true, text: "Elevation (m)" } },
    },
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Elevation Profile</h2>
        <Line data={data} options={options} />

        <button className="btn" style={{ marginTop: 20 }} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
