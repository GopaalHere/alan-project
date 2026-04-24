import { useEffect, useState, useContext } from "react";
import { Line } from "react-chartjs-2";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [trendData, setTrendData] = useState([]);
  const [reports, setReports] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [mode, setMode] = useState("user");
  

  // Fetch trends
  useEffect(() => {
    const endpoint =
      mode === "user" ? "/analytics/user-trends" : "/analytics/global-trends";

    API.get(endpoint).then((res) => setTrendData(res.data));
  }, [mode]);

  // Fetch reports
  useEffect(() => {
  const fetchReports = async () => {
    try {
      const [globalRes, userRes] = await Promise.all([
        API.get("/reports/public"), // 🌍 ALL reports
        API.get("/reports"),        // 👤 USER reports
      ]);

      setAllReports(globalRes.data);
      setReports(userRes.data);

    } catch (err) {
      console.error(err);
    }
  };

  fetchReports();
}, []);

  // Chart config
  const chartData = {
    labels: trendData.map((d) => d._id),
    datasets: [
      {
        label: "Avg Brightness",
        data: trendData.map((d) => d.avgBrightness),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.2)",
        tension: 0.4,
        pointRadius: 3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: "#fff" } },
    },
    scales: {
      x: { ticks: { color: "#aaa" } },
      y: { ticks: { color: "#aaa" } },
    },
  };

  const handleValidate = async (id) => {
    try {
      await API.put(`/reports/${id}/validate`);
      setReports((prev) =>
        prev.map((r) => (r._id === id ? { ...r, validated: true } : r))
      );
    } catch {
      alert("Failed to validate");
    }
  };

  const totalReports = allReports.length;

  const avgBrightness =
    reports.length > 0
      ? (
        reports.reduce((acc, r) => acc + (r.brightnessScore || 0), 0) /
        reports.length
      ).toFixed(1)
      : 0;

  const userReports = reports.length;

  return (
    <div className="min-h-screen bg-linear-to-br from-black via-gray-900 to-gray-800 text-white p-6">

      <div className="max-w-6xl mx-auto space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 text-sm">
            Track and analyze light pollution trends
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">

          {/* Total Reports */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-lg shadow-md">
            <p className="text-gray-400 text-sm">Total Reports</p>
            <h2 className="text-2xl font-bold">{totalReports}</h2>
          </div>

          {/* Avg Brightness */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-lg shadow-md">
            <p className="text-gray-400 text-sm">Avg Brightness</p>
            <h2 className="text-2xl font-bold">{avgBrightness}%</h2>
          </div>

          {/* Your Contributions */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-lg shadow-md">
            <p className="text-gray-400 text-sm">Your Contributions</p>
            <h2 className="text-2xl font-bold">{userReports}</h2>
          </div>

        </div>

        {/* CHART CARD */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">

          {/* Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode("user")}
              className={`px-4 py-2 rounded-lg transition ${mode === "user"
                ? "bg-blue-600"
                : "bg-gray-700 hover:bg-gray-600"
                }`}
            >
              My Data
            </button>

            <button
              onClick={() => setMode("global")}
              className={`px-4 py-2 rounded-lg transition ${mode === "global"
                ? "bg-blue-600"
                : "bg-gray-700 hover:bg-gray-600"
                }`}
            >
              Global Data
            </button>
          </div>

          {/* Chart */}
          <div className="h-[350px]">
            {trendData.length > 0 ? (
              <Line data={chartData} options={chartOptions} />
            ) : (
              <p className="text-gray-400">No trend data available</p>
            )}
          </div>
        </div>

        {/* REPORTS */}
        <div>
          <h2 className="text-xl font-semibold mb-4">My Reports</h2>

          <div className="grid md:grid-cols-2 gap-4">
            {reports.length === 0 && (
              <p className="text-gray-400">No reports submitted yet.</p>
            )}

            {reports.map((r) => (
              <div
                key={r._id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-4 backdrop-blur-lg hover:bg-white/10 transition"
              >
                {/* Image */}
                <img
                  src={r.photoUrl}
                  alt="Report"
                  className="w-28 h-28 object-cover rounded-lg"
                />

                {/* Info */}
                <div className="flex flex-col text-sm gap-1">
                  <p>
                    <span className="text-gray-400">Brightness:</span>{" "}
                    {r.brightnessScore}%
                  </p>
                  <p><strong>Status:</strong> {r.pollutionLabel || "Unknown"}</p>
                  <p className="text-xs text-gray-400">
                    {r.impact || "No analysis available"}
                  </p>
                  <p>
                    <span className="text-gray-400">Tags:</span>{" "}
                    {r.tags?.join(", ") || "None"}
                  </p>

                  <p className="text-gray-500 text-xs">
                    {new Date(r.timestamp).toLocaleString()}
                  </p>

                  {/* Admin */}
                  {user?.role === "admin" && (
                    <div className="mt-2">
                      {!r.validated ? (
                        <button
                          onClick={() => handleValidate(r._id)}
                          className="bg-green-600 px-3 py-1 rounded text-xs hover:bg-green-500"
                        >
                          Validate
                        </button>
                      ) : (
                        <span className="text-green-400 text-xs">
                          ✔ Validated
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}