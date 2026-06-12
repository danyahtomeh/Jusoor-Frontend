import { useState } from "react";

interface GestureHUDProps {
  gesture: string | null;
  confidence?: number;
}

/**
 * GestureHUD - Displays the currently detected gesture as a floating pill.
 * Features a glow effect for visual feedback in peripheral vision.
 */
const GestureHUD = ({ gesture, confidence = 0 }: GestureHUDProps) => {
  if (!gesture) return null;

  const gestureEmojis: Record<string, string> = {
    HELLO: "👋",
    "THANK YOU": "🙏",
    YES: "👍",
    NO: "✊",
    HELP: "☝️",
  };

  return (
    <div className="flex flex-col items-center gap-2 animate-slide-up">
      <div className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold text-xl glow-primary transition-echo flex items-center gap-3">
        <span className="text-2xl">{gestureEmojis[gesture] || "🤚"}</span>
        <span>{gesture}</span>
      </div>
      {confidence > 0 && (
        <div className="text-xs text-muted-foreground">
          {Math.round(confidence * 100)}% confidence
        </div>
      )}
    </div>
  );
};

export default GestureHUD;
