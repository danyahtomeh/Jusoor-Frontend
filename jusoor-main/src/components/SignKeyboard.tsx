import { useState } from "react";
import { Globe, Delete, CornerDownLeft, Space, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EN_ROWS, AR_ROWS } from "@/lib/signMap";
import SignChar from "./SignChar";

interface SignKeyboardProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  initialLang?: "ar" | "en";
}

/** Frequently-used emojis shown as a quick-insert strip in place of the old
 *  word-dictionary suggestions. */
const QUICK_EMOJIS = ["😀","😂","😍","😢","😡","👍","👎","🙏","👋","🆘","❤️","🔥","🎉","✅","❌","🤝","👌","🤔","😴","😎"];

/**
 * Modern on-screen keyboard. Fully contained within its parent width on any
 * screen size — keys flex equally, suggestion/phrase row scrolls horizontally.
 */
const SignKeyboard = ({ value, onChange, onSend, initialLang = "ar" }: SignKeyboardProps) => {
  const [lang, setLang] = useState<"ar" | "en">(initialLang);
  const [showEmojis, setShowEmojis] = useState(false);
  const rows = lang === "ar" ? AR_ROWS : EN_ROWS;

  const press = (ch: string) => onChange(value + ch);
  const backspace = () => onChange(value.slice(0, -1));
  const space = () => onChange(value + " ");
  const insertEmoji = (emoji: string) => onChange(value + emoji);

  return (
    <div
      className="w-full max-w-full min-w-0 box-border overflow-hidden bg-gradient-to-b from-secondary/80 to-secondary/40 border-t border-border p-2 select-none safe-bottom"
      dir={lang === "ar" ? "rtl" : "ltr"}
      role="group"
      aria-label={lang === "ar" ? "كيبورد لغة الإشارة" : "Sign-language keyboard"}
    >
      {/* Top bar: language + emoji toggle */}
      <div className="flex items-center justify-between mb-1.5 gap-2 min-w-0">
        <button
          type="button"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card border border-border text-[11px] font-bold text-foreground hover:bg-muted transition-colors"
        >
          <Globe className="w-3 h-3" aria-hidden="true" />
          {lang === "ar" ? "العربية" : "English"}
        </button>
        <button
          type="button"
          onClick={() => setShowEmojis((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
            showEmojis ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:bg-muted"
          }`}
          aria-pressed={showEmojis}
        >
          <Smile className="w-3 h-3" aria-hidden="true" />
          {lang === "ar" ? "إيموجي" : "Emojis"}
        </button>
      </div>

      {/* Emoji strip — horizontal scroll of frequently-used emojis */}
      {showEmojis && (
        <div className="w-full max-w-full overflow-x-auto overflow-y-hidden mb-1.5 scrollbar-none">
          <div className="flex flex-nowrap gap-1 w-max">
            {QUICK_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => insertEmoji(e)}
                className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-card border border-border hover:bg-muted text-xl leading-none"
                aria-label={e}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}


      {/* Letter rows */}
      <div className="space-y-1 w-full">
        {rows.map((row, i) => (
          <div key={i} className="flex justify-center gap-[2px] w-full min-w-0">
            {row.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => press(ch)}
                aria-label={`${ch}`}
                className="flex-1 min-w-0 basis-0 h-11 sm:h-12 rounded-lg bg-card border border-border hover:bg-primary/10 active:scale-95 active:bg-primary/20 transition-all flex flex-col items-center justify-center gap-0.5 shadow-sm overflow-hidden px-0"
              >
                <SignChar ch={ch} size={22} />
                <span className="text-[11px] sm:text-xs font-bold text-foreground leading-none truncate max-w-full">{ch}</span>
              </button>
            ))}
          </div>
        ))}

        {/* Bottom row */}
        <div className="flex gap-[2px] pt-1 w-full min-w-0">
          <button
            type="button"
            onClick={backspace}
            className="shrink-0 px-2.5 h-10 rounded-md bg-card border border-border hover:bg-muted active:scale-95 flex items-center justify-center shadow-sm"
            aria-label={lang === "ar" ? "حذف" : "Backspace"}
          >
            <Delete className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={space}
            className="flex-1 min-w-0 h-10 rounded-md bg-card border border-border hover:bg-muted active:scale-95 flex items-center justify-center gap-1.5 shadow-sm text-[11px] font-bold text-muted-foreground"
            aria-label={lang === "ar" ? "مسافة" : "Space"}
          >
            <Space className="w-4 h-4" aria-hidden="true" /> {lang === "ar" ? "مسافة" : "Space"}
          </button>
          <Button
            type="button"
            onClick={onSend}
            disabled={!value.trim()}
            className="shrink-0 h-10 px-3 rounded-md gap-1.5"
            aria-label={lang === "ar" ? "إرسال" : "Send"}
          >
            <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{lang === "ar" ? "إرسال" : "Send"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SignKeyboard;
