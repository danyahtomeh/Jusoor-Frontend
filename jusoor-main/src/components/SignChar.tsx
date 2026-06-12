import { useEffect, useState } from "react";
import { getSignImage, isEmoji } from "@/lib/signMap";

interface Props {
  ch: string;
  size?: number;
  className?: string;
  /** Kept for API compatibility; no longer affects rendering. */
  tinted?: boolean;
}

/** Renders a real sign-language hand image for a single character when available.
 *  If no image exists, renders nothing (no emoji fallback). Pass-through for actual emojis. */
const SignChar = ({ ch, size = 24, className = "" }: Props) => {
  if (!ch || ch === " ") return null;
  const src = getSignImage(ch);
  const [imgSrc, setImgSrc] = useState<string | null>(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={ch}
        width={size}
        height={size}
        loading="lazy"
        draggable={false}
        onError={() => {
          if (!src) return;
          const encoded = src.replace(/([^/]+)\.png$/, (_, fileName) => `${encodeURIComponent(fileName)}.png`);
          if (imgSrc !== encoded) {
            setImgSrc(encoded);
            return;
          }
          setImgSrc(null);
        }}
        className={`inline-block align-middle object-contain rounded-md bg-white ring-1 ring-primary/30 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  // Pass-through real emoji glyphs (e.g. whole-word signs like 👋)
  if (isEmoji(ch)) {
    return (
      <span
        className={`inline-flex items-center justify-center align-middle leading-none ${className}`}
        style={{ fontSize: size, lineHeight: 1 }}
        aria-hidden="true"
      >
        {ch}
      </span>
    );
  }

  // No image and not an emoji → render nothing (no hand/letter fallback).
  return null;
};

export default SignChar;
