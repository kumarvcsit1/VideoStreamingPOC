import { useEffect, useRef } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export default function VideoPlayer({ id }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.load();
    video.play().catch(() => {});
  }, [id]);

  return (
    <video
      ref={videoRef}
      src={`${API_BASE_URL}/api/video/${id}`}
      controls
      autoPlay
      preload="metadata"
      controlsList="nodownload noplaybackrate"
      disablePictureInPicture
      onContextMenu={(e) => e.preventDefault()}
      style={{
        display: "block",
        width: "100%",
        height: 506,
        objectFit: "contain",
        background: "#000",
        borderRadius: 8,
      }}
    />
  );
}