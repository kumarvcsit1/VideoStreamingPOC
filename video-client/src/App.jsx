import { useEffect, useState } from "react";
import VideoPlayer from "./VideoPlayer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export default function App() {
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/videos`)
      .then((r) => {
        if (!r.ok) {
          throw new Error(`API request failed: ${r.status}`);
        }
        return r.json();
      })
      .then((ids) => {
        setVideos(ids);
        setSelected(ids[0] ?? "");
      })
      .catch((err) => {
        console.error("Error loading videos:", err);
        setError("Unable to load videos. Please check API connectivity.");
      });
  }, []);

  return (
    <div
      style={{
        width: "900px",
        maxWidth: "100%",
        margin: "0 auto",
        padding: 24,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <h2 style={{ margin: 0, textAlign: "center" }}>
        Video Streaming POC
      </h2>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        style={{
          padding: "8px 12px",
          fontSize: 16,
          alignSelf: "flex-start",
        }}
      >
        {videos.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      {selected && <VideoPlayer id={selected} />}
    </div>
  );
}