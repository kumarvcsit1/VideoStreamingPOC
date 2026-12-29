import { useEffect, useState } from "react";
import VideoPlayer from "./VideoPlayer";

export default function App() {
  const [videos, setVideos] = useState([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    fetch("/api/videos")
      .then((r) => r.json())
      .then((ids) => {
        setVideos(ids);
        setSelected(ids[0] ?? "");
      });
  }, []);

  return (
    <div
      style={{
        width: "900px",        // fixed width, no longer depends on video size
        maxWidth: "100%",
        margin: "0 auto",
        padding: 24,
        boxSizing: "content-box",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <h2 style={{ margin: 0, textAlign: "center" }}>Video Streaming POC</h2>

      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        style={{ padding: "8px 12px", fontSize: 16, alignSelf: "flex-start" }}
      >
        {videos.map((v) => (
          <option key={v} value={v}>{v}</option>
        ))}
      </select>

      {selected && <VideoPlayer id={selected} />}
    </div>
  );
}