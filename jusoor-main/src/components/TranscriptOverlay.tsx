import { Hand, Mic } from "lucide-react";
import { isEmoji } from "@/lib/signMap";
import SignChar from "./SignChar";

interface TranscriptItem {
  type: "sign" | "speech";
  text: string;
  /** Detected script: "ar" | "en". When omitted, auto-detected from text. */
  lang?: "ar" | "en";
  /** True while the speech result is still interim (live, not yet finalized). */
  interim?: boolean;
  /** Who produced this transcript line. */
  from?: "me" | "them";
  /** Optional display label for the author (e.g. contact name). */
  author?: string;
  timestamp: number;
}

interface TranscriptOverlayProps {
  items: TranscriptItem[];
  maxItems?: number;
}

const AR_RE = /[\u0600-\u06FF]/;

const detectLang = (t: string): "ar" | "en" => (AR_RE.test(t) ? "ar" : "en");

/** Inline sign-glyph rendering: full-word signs when known else per-letter. */
const SignLine = ({ text }: { text: string }) => {
  if (!text) return null;
  const tokens = text.split(/(\s+)/);
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-1 leading-none mb-1" aria-hidden="true">
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) return <span key={i}>{" "}</span>;
        if (isEmoji(tok)) return <span key={i} className="text-base">{tok}</span>;
        return (
          <span key={i} className="inline-flex items-center gap-0.5">
            {[...tok].map((c, j) => <SignChar key={j} ch={c} size={20} />)}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Bilingual transcript HUD:
 *   - row 1: sign glyphs (live language-aware)
 *   - row 2: the spoken/typed text in its original script
 */
const TranscriptOverlay = ({ items, maxItems = 4 }: TranscriptOverlayProps) => {
  const visible = items.slice(-maxItems);
  if (visible.length === 0) return null;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-2 pointer-events-none">
      {visible.map((item, i) => {
        const lang = item.lang ?? detectLang(item.text);
        const isSign = item.type === "sign";
        return (
          <div
            key={item.timestamp + i}
            dir={lang === "ar" ? "rtl" : "ltr"}
            className={`p-3 rounded-2xl backdrop-blur-xl border transition-echo animate-slide-up ${
              isSign
                ? "bg-primary/10 border-primary/30 text-primary"
                : "bg-card/80 border-border text-foreground"
            }`}
            style={{ opacity: 0.55 + (0.45 * (i + 1)) / visible.length }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest opacity-70">
                {isSign ? <Hand className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                {isSign ? "Sign" : "Voice"}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">
                {lang === "ar" ? "AR" : "EN"}
              </span>
              {item.author && (
                <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md ${
                  item.from === "me" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
                }`}>
                  {item.author}
                </span>
              )}
              {item.interim && (
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 animate-pulse">…</span>
              )}
            </div>
            <SignLine text={item.text} />
            <p className={`text-lg leading-snug font-bold break-words ${item.interim ? "italic opacity-80" : ""}`}>{item.text}</p>
          </div>
        );
      })}
    </div>
  );
};

export { TranscriptOverlay, detectLang };
export type { TranscriptItem };
