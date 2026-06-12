import { useRef, useEffect } from "react";

interface RemoteVideoProps {
  stream: MediaStream;
  className?: string;
}

/** Renders a remote peer's MediaStream */
const RemoteVideo = ({ stream, className = "" }: RemoteVideoProps) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      className={`w-full h-full object-cover min-h-[280px] lg:min-h-0 ${className}`}
    />
  );
};

export default RemoteVideo;
