import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { useT } from "@/lib/i18n";

/**
 * Lets the user pick the language Web Speech API tries to recognize, INDEPENDENTLY
 * of the site UI language. The choice is persisted to localStorage and consumed by
 * <SpeechToText> via getDefaultRecognitionLang().
 *
 * Notify children to remount via the `onChange` callback (parent should bump a `key`)
 * so the recognizer picks up the new lang immediately.
 */
const OPTIONS: { value: string; ar: string; en: string }[] = [
  { value: "ar-SA", ar: "العربية (السعودية)", en: "Arabic (SA)" },
  { value: "ar-EG", ar: "العربية (مصر)", en: "Arabic (EG)" },
  { value: "ar-JO", ar: "العربية (الأردن)", en: "Arabic (JO)" },
  { value: "en-US", ar: "الإنجليزية (US)", en: "English (US)" },
  { value: "en-GB", ar: "الإنجليزية (UK)", en: "English (UK)" },
  { value: "fr-FR", ar: "الفرنسية", en: "French" },
  { value: "es-ES", ar: "الإسبانية", en: "Spanish" },
  { value: "de-DE", ar: "الألمانية", en: "German" },
  { value: "tr-TR", ar: "التركية", en: "Turkish" },
  { value: "ur-PK", ar: "الأردية", en: "Urdu" },
];

interface Props {
  onChange?: (lang: string) => void;
  className?: string;
}

const STTLangPicker = ({ onChange, className = "" }: Props) => {
  const { lang } = useT();
  const ar = lang === "ar";
  const [value, setValue] = useState<string>(() => {
    if (typeof window === "undefined") return ar ? "ar-SA" : "en-US";
    return localStorage.getItem("echo_stt_lang") || (ar ? "ar-SA" : "en-US");
  });

  useEffect(() => {
    // If the user has never set a preference, follow the UI lang when it changes.
    const stored = localStorage.getItem("echo_stt_lang");
    if (!stored) setValue(ar ? "ar-SA" : "en-US");
  }, [ar]);

  const update = (v: string) => {
    setValue(v);
    localStorage.setItem("echo_stt_lang", v);
    onChange?.(v);
  };

  return (
    <label className={`inline-flex items-center gap-1.5 ${className}`} title={ar ? "لغة التعرف على الصوت" : "Speech recognition language"}>
      <Languages className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
      <select
        value={value}
        onChange={(e) => update(e.target.value)}
        className="h-10 rounded-xl border border-border bg-card text-xs px-2 max-w-[140px]"
        aria-label={ar ? "لغة التعرف على الصوت" : "Speech recognition language"}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {ar ? o.ar : o.en}
          </option>
        ))}
      </select>
    </label>
  );
};

export default STTLangPicker;
