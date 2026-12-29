import { useEffect, useRef } from "react";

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
      src={`/api/video/${id}`}
      controls
      autoPlay
      preload="metadata"
      controlsList="nodownload noplaybackrate"
      disablePictureInPicture
      onContextMenu={(e) => e.preventDefault()}
      style={{
        display: "block",
        width: "100%",
        height: 506,           // fixed height (900 x 506 is about 16:9)
        objectFit: "contain",
        background: "#000",
        borderRadius: 8,
      }}
    />
  );
}