import { useRef, useEffect, useCallback, useState } from "react";
import { analyzeGesture, type Landmark } from "@/lib/gestureAnalyzer";

interface GestureEngineProps {
  onGesture: (gesture: string, confidence: number) => void;
  videoRef?: React.RefObject<HTMLVideoElement>;
  active?: boolean;
  /** Reuse an existing camera stream (e.g. the one already owned by a call)
   *  instead of opening a new getUserMedia. Avoids camera-in-use conflicts. */
  stream?: MediaStream | null;
}

// MediaPipe Hands CDN
const HANDS_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240";

/**
 * GestureEngine — Uses MediaPipe Hands for real hand landmark detection.
 * Falls back to skin-color heuristic if MediaPipe fails to load or to keep
 * processing frames.
 */
const GestureEngine = ({ onGesture, active = true, stream }: GestureEngineProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handsRef = useRef<any>(null);
  const lastGestureRef = useRef<string>("");
  const gestureCountRef = useRef(0);
  const frameIdRef = useRef<number>(0);
  const [mode, setMode] = useState<"loading" | "mediapipe" | "fallback">("loading");
  const activeRef = useRef(active);

  useEffect(() => { activeRef.current = active; }, [active]);

  // Stable gesture callback with debounce (8 consecutive frames)
  const processLandmarks = useCallback((landmarks: Landmark[]) => {
    const result = analyzeGesture(landmarks);
    if (!result) return;

    if (result.gesture === lastGestureRef.current) {
      gestureCountRef.current++;
    } else {
      gestureCountRef.current = 1;
      lastGestureRef.current = result.gesture;
    }

    if (gestureCountRef.current >= 8) {
      onGesture(result.gesture, result.confidence);
      gestureCountRef.current = 0;
    }
  }, [onGesture]);

  // Initialize MediaPipe Hands
  useEffect(() => {
    let cancelled = false;

    async function initMediaPipe() {
      try {
        // Dynamic import of MediaPipe Hands via CDN script
        const script = document.createElement("script");
        script.src = `${HANDS_CDN}/hands.js`;
        script.async = true;

        await new Promise<void>((resolve, reject) => {
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load MediaPipe Hands"));
          document.head.appendChild(script);
        });

        if (cancelled) return;

        const mp = (window as any);
        if (!mp.Hands) {
          throw new Error("MediaPipe Hands not available");
        }

        const hands = new mp.Hands({
          locateFile: (file: string) => `${HANDS_CDN}/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0, // Lite model for performance
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.5,
        });

        hands.onResults((results: any) => {
          if (!activeRef.current) return;
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            processLandmarks(results.multiHandLandmarks[0] as Landmark[]);
          }
        });

        handsRef.current = hands;
        if (!cancelled) setMode("mediapipe");
      } catch (err) {
        console.warn("MediaPipe Hands failed to load, using fallback:", err);
        if (!cancelled) setMode("fallback");
      }
    }

    initMediaPipe();
    return () => { cancelled = true; };
  }, [processLandmarks]);

  // Attach to provided stream if any; otherwise open the camera ourselves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let ownedStream: MediaStream | null = null;

    if (stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    } else {
      navigator.mediaDevices
        .getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } })
        .then((s) => {
          ownedStream = s;
          video.srcObject = s;
          video.play().catch(() => {});
        })
        .catch((err) => console.error("Camera access denied:", err));
    }

    return () => {
      ownedStream?.getTracks().forEach((t) => t.stop());
    };
  }, [stream]);

  // Detection loop
  useEffect(() => {
    if (!active || mode === "loading") return;

    const video = videoRef.current;
    if (!video) return;

    let running = true;
    let mpFailures = 0;

    const loop = async () => {
      if (!running || !activeRef.current) return;
      if (video.readyState >= 2) {
        if (mode === "mediapipe" && handsRef.current) {
          try {
            await handsRef.current.send({ image: video });
            mpFailures = 0;
          } catch {
            mpFailures++;
            // MediaPipe WASM/asset load can fail on some sandboxes. Fall back
            // to the skin-color heuristic after a few consecutive errors so
            // the UI keeps responding instead of going silent.
            if (mpFailures >= 5) {
              console.warn("MediaPipe send() failing — switching to fallback");
              setMode("fallback");
            }
          }
        } else if (mode === "fallback") {
          fallbackDetect(video);
        }
      }
      // ~10 FPS for performance
      frameIdRef.current = window.setTimeout(() => {
        if (running) requestAnimationFrame(loop);
      }, 100) as unknown as number;
    };

    requestAnimationFrame(loop);

    return () => {
      running = false;
      clearTimeout(frameIdRef.current);
    };
  }, [active, mode]);

  // Fallback: skin-color based heuristic detection
  const fallbackDetect = useCallback((video: HTMLVideoElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = 160;
    canvas.height = 120;
    ctx.drawImage(video, 0, 0, 160, 120);

    const imageData = ctx.getImageData(0, 0, 160, 120);
    const data = imageData.data;

    let skinPixels = 0;
    let minY = 120, maxY = 0, minX = 160, maxX = 0;

    for (let y = 0; y < 120; y += 2) {
      for (let x = 0; x < 160; x += 2) {
        const i = (y * 160 + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 95 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 15) {
          skinPixels++;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
    }

    if (skinPixels > 100) {
      const spread = (maxY - minY) / 120;
      const wSpread = (maxX - minX) / 160;
      const cx = (minX + maxX) / 2 / 160;
      const cy = (minY + maxY) / 2 / 120;

      const landmarks = buildSyntheticLandmarks(cx, cy, spread, wSpread);
      processLandmarks(landmarks);
    }
  }, [processLandmarks]);

  return (
    <>
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} className="hidden" />
    </>
  );
};

/** Generate synthetic landmarks from skin region for fallback mode */
function buildSyntheticLandmarks(cx: number, cy: number, spread: number, wSpread: number): Landmark[] {
  const lm: Landmark[] = [];
  lm.push({ x: cx, y: cy + spread * 0.4, z: 0 }); // wrist

  const isOpen = spread > 0.25 && wSpread > 0.2;
  const isCompact = spread < 0.15 && wSpread < 0.15;
  const isPeace = spread > 0.2 && wSpread > 0.12 && wSpread < 0.22;
  const isPointing = spread > 0.2 && wSpread < 0.15;

  const fingers = [
    { ext: isOpen && !isCompact, dx: -0.3, scale: 0.2 },   // thumb (1-4)
    { ext: isOpen || isPointing || isPeace, dx: -0.1, scale: 0.5 }, // index (5-8)
    { ext: isOpen || isPeace, dx: 0, scale: 0.5 },          // middle (9-12)
    { ext: isOpen, dx: 0.1, scale: 0.45 },                  // ring (13-16)
    { ext: isOpen, dx: 0.2, scale: 0.4 },                   // pinky (17-20)
  ];

  for (const f of fingers) {
    for (let i = 0; i < 4; i++) {
      const t = (i + 1) / 4;
      lm.push({
        x: cx + wSpread * f.dx * t,
        y: f.ext ? cy - spread * f.scale * t : cy + spread * 0.05,
        z: 0,
      });
    }
  }

  return lm;
}

export default GestureEngine;
