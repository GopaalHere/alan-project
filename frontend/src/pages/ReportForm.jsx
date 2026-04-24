import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function ReportForm() {
  const [form, setForm] = useState({
    lat: "",
    lng: "",
    notes: "",
    tags: "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Detect location
  const detectLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setForm({
          ...form,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => alert("Could not fetch location")
    );
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return alert("Please upload an image");

    setLoading(true);

    try {
      const data = new FormData();
      data.append("image", image);
      data.append("lat", form.lat);
      data.append("lng", form.lng);
      data.append("notes", form.notes);
      data.append("tags", form.tags);

      await API.post("/reports", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      navigate("/dashboard");
    } catch {
      alert("Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-gray-800 px-4 relative overflow-hidden">

      {/* Glow */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-blue-500/20 blur-3xl rounded-full"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-green-500/20 blur-3xl rounded-full"></div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">

        <h2 className="text-2xl font-bold text-white mb-2">
          Submit Report
        </h2>

        <p className="text-gray-400 text-sm mb-6">
          Capture and contribute light pollution data
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>

          {/* Location */}
          <button
            type="button"
            onClick={detectLocation}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition"
          >
          Detect My Location
          </button>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Latitude"
              className="p-3 rounded-lg bg-black/40 border border-gray-700 text-white"
              value={form.lat}
              onChange={(e) =>
                setForm({ ...form, lat: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Longitude"
              className="p-3 rounded-lg bg-black/40 border border-gray-700 text-white"
              value={form.lng}
              onChange={(e) =>
                setForm({ ...form, lng: e.target.value })
              }
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <input
              type="file"
              accept="image/*"
              className="w-full text-gray-300"
              onChange={(e) => {
                const file = e.target.files[0];
                setImage(file);
                setPreview(URL.createObjectURL(file));
              }}
            />

            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg border border-gray-700"
              />
            )}
          </div>

          {/* Notes */}
          <textarea
            placeholder="Notes (optional)"
            rows="3"
            className="w-full p-3 rounded-lg bg-black/40 border border-gray-700 text-white"
            value={form.notes}
            onChange={(e) =>
              setForm({ ...form, notes: e.target.value })
            }
          />

          {/* Tags */}
          <input
            type="text"
            placeholder="Tags (streetlight, residential...)"
            className="w-full p-3 rounded-lg bg-black/40 border border-gray-700 text-white"
            value={form.tags}
            onChange={(e) =>
              setForm({ ...form, tags: e.target.value })
            }
          />

          {/* Submit */}
          <button
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-lg text-white font-semibold transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
}