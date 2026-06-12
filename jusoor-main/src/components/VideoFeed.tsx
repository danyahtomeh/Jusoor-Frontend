import { useRef, useEffect, forwardRef, useImperativeHandle, useState } from "react";

interface VideoFeedProps {
  className?: string;
  label?: string;
  mirrored?: boolean;
  onStream?: (stream: MediaStream) => void;
}

export interface VideoFeedHandle {
  getStream: () => MediaStream | null;
  getVideo: () => HTMLVideoElement | null;
}

/**
 * VideoFeed - Webcam video component with label overlay.
 * Provides access to the underlying stream and video element via ref.
 */
const VideoFeed = forwardRef<VideoFeedHandle, VideoFeedProps>(
  ({ className = "", label, mirrored = true, onStream }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasStream, setHasStream] = useState(false);

    useImperativeHandle(ref, () => ({
      getStream: () => (videoRef.current?.srcObject as MediaStream) || null,
      getVideo: () => videoRef.current,
    }));

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      navigator.mediaDevices
        .getUserMedia({
          video: { width: 1280, height: 720, facingMode: "user" },
          audio: false,
        })
        .then((stream) => {
          video.srcObject = stream;
          video.play();
          setHasStream(true);
          onStream?.(stream);
        })
        .catch((err) => console.error("Camera error:", err));

      return () => {
        if (video.srcObject) {
          (video.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
        }
      };
    }, [onStream]);

    return (
      <div className={`relative overflow-hidden bg-secondary ${className}`}>
        {/* Label badge */}
        {label && (
          <div className="absolute top-4 left-4 z-10 px-3 py-1.5 surface-glass rounded-xl text-xs font-medium text-foreground">
            {label}
          </div>
        )}

        {/* Video element */}
        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${mirrored ? "scale-x-[-1]" : ""}`}
          playsInline
          muted
          autoPlay
        />

        {/* Placeholder when no stream */}
        {!hasStream && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-muted-foreground text-sm italic animate-pulse">
              Initializing camera...
            </div>
          </div>
        )}
      </div>
    );
  }
);

VideoFeed.displayName = "VideoFeed";

export default VideoFeed;
