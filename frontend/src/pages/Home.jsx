import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import L from "leaflet";
import "leaflet.heat";
import { useEffect, useState, useContext } from "react";
import API from "../api/axios";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

// Heatmap Layer
function HeatmapLayer({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!map || points.length === 0) return;

    const heatLayer = L.heatLayer(points, {
      radius: 45,
      blur: 30,
      maxZoom: 18,
      minOpacity: 0.5,
    });

    heatLayer.addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
}

export default function Home() {
  const [heatData, setHeatData] = useState([]);
  const [reports, setReports] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    API.get("/reports/public")
      .then((res) => {
        const formatted = res.data.map((r) => {
          const intensity = Math.pow(
            (r.pollutionScore || r.brightnessScore || 0) / 100,
            1.5
          );

          return [
            r.location.coordinates[1],
            r.location.coordinates[0],
            intensity,
          ];
        });

        setReports(res.data);
        setHeatData(formatted);
      })
      .catch(() => {
        setReports([]);
        setHeatData([]);
      });
  }, []);

  return (
    <div className="relative w-full h-[90vh] overflow-hidden">

      {/* MAP */}
      <MapContainer
        center={[20.59, 78.96]}
        zoom={5}
        className="w-full h-full z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; OpenStreetMap & CartoDB"
        />

        {heatData.length > 0 && <HeatmapLayer points={heatData} />}

        {reports.map((r) => (
          <Marker
            key={r._id}
            position={[
              r.location.coordinates[1],
              r.location.coordinates[0],
            ]}
          >
            <Popup>
              <div className="text-sm">
                <p><strong>Brightness:</strong> {r.brightnessScore}%</p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    className={
                      r.pollutionLevel === "low"
                        ? "text-blue-400"
                        : r.pollutionLevel === "medium"
                        ? "text-yellow-400"
                        : "text-red-400"
                    }
                  >
                    {r.pollutionLabel || "Unknown"}
                  </span>
                </p>

                <p className="text-xs text-gray-400">
                  {r.impact || "No analysis available"}
                </p>

                <p><strong>Tags:</strong> {r.tags?.join(", ") || "None"}</p>

                <img
                  src={r.photoUrl}
                  alt="Report"
                  style={{
                    width: "120px",
                    marginTop: "5px",
                    borderRadius: "8px",
                  }}
                />
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* OVERLAY (ONLY IF NOT LOGGED IN) */}
      {!user && (
        <div className="absolute top-10 left-10 z-[1000] pointer-events-auto bg-gradient-to-br from-black/80 to-gray-900/70 text-white p-6 rounded-xl backdrop-blur-md shadow-2xl max-w-sm border border-white/10">

          <h2 className="text-2xl font-bold mb-2">
            🌌 Light Pollution Tracker
          </h2>

          <p className="text-sm text-gray-300 mb-4">
            Explore light pollution across regions and contribute your own reports.
          </p>

          <div className="flex gap-2">
            <Link
              to="/register"
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-500 transition"
            >
              Get Started
            </Link>

            <Link
              to="/login"
              className="border border-gray-400 px-4 py-2 rounded-lg hover:bg-gray-700 transition"
            >
              Login
            </Link>
          </div>
        </div>
      )}

      {/* LEGEND */}
      <div className="absolute bottom-10 left-10 z-[1000] bg-black/70 text-white px-4 py-3 rounded-xl shadow-lg backdrop-blur-md border border-white/10">

        <p className="text-xs text-gray-300 mb-2">Pollution Intensity</p>

        <div className="flex items-center gap-2">
          <span className="text-xs">Low</span>

          <div className="w-32 h-2 rounded-full bg-gradient-to-r from-blue-500 via-green-400 via-yellow-300 to-red-500"></div>

          <span className="text-xs">High</span>
        </div>
      </div>

    </div>
  );
}