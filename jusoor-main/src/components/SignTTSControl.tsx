import { useEffect, useState, useCallback, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getVoices, signToSpeakable, speak, stopSpeaking, ttsSupported, type TTSLang } from "@/lib/tts";
import { useT } from "@/lib/i18n";

interface SignTTSControlProps {
  /** Compact pill style suitable for call/test toolbars. */
  className?: string;
}

/**
 * Hook + UI control: lets a hearing user toggle text-to-speech that reads
 * recognized sign gestures aloud. Returns a `speakSign` function for parents
 * to call when a new gesture is detected.
 */
export function useSignTTS() {
  const { lang } = useT();
  const [enabled, setEnabled] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState<string>("");
  const [rate, setRate] = useState(1);
  const lastSpokenRef = useRef<{ sign: string; at: number }>({ sign: "", at: 0 });

  useEffect(() => {
    if (!ttsSupported()) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      setVoiceName((cur) => {
        if (cur && list.some((v) => v.name === cur)) return cur;
        // Prefer a voice matching current UI language.
        const match = list.find((v) => v.lang?.toLowerCase().startsWith(lang));
        return match?.name || list[0]?.name || "";
      });
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      stopSpeaking();
      window.speechSynthesis.onvoiceschanged = null as any;
    };
  }, [lang]);

  const speakSign = useCallback(
    (sign: string) => {
      if (!enabled || !sign) return;
      const now = Date.now();
      // Avoid re-speaking the same sign rapidly.
      if (lastSpokenRef.current.sign === sign && now - lastSpokenRef.current.at < 1500) return;
      lastSpokenRef.current = { sign, at: now };
      const text = signToSpeakable(sign, lang as TTSLang);
      speak(text, { voiceName, rate, lang: lang as TTSLang });
    },
    [enabled, voiceName, rate, lang]
  );

  return { enabled, setEnabled, voices, voiceName, setVoiceName, rate, setRate, speakSign };
}

interface ControlUIProps extends SignTTSControlProps {
  state: ReturnType<typeof useSignTTS>;
}

/** Visual control bound to a useSignTTS state. Place this in any toolbar. */
const SignTTSControl = ({ state, className = "" }: ControlUIProps) => {
  const { lang } = useT();
  const ar = lang === "ar";
  const { enabled, setEnabled, voices, voiceName, setVoiceName, rate, setRate } = state;

  if (!ttsSupported()) return null;

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      <Button
        variant={enabled ? "default" : "outline"}
        size="sm"
        onClick={() => {
          const next = !enabled;
          setEnabled(next);
          if (!next) stopSpeaking();
        }}
        className="h-10 rounded-xl gap-1.5"
        aria-pressed={enabled}
        title={ar ? "قراءة الإشارات بصوت" : "Speak signs aloud"}
      >
        {enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        <span className="hidden sm:inline text-xs font-bold">
          {enabled ? (ar ? "صوت مفعّل" : "Voice on") : (ar ? "تشغيل الصوت" : "Speak signs")}
        </span>
      </Button>

      {enabled && voices.length > 0 && (
        <>
          <select
            value={voiceName}
            onChange={(e) => setVoiceName(e.target.value)}
            className="h-10 rounded-xl border border-border bg-card text-xs px-2 max-w-[160px]"
            aria-label={ar ? "اختر الصوت" : "Choose voice"}
          >
            {voices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>{ar ? "السرعة" : "Speed"} {rate.toFixed(1)}x</span>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-20"
              aria-label={ar ? "سرعة القراءة" : "Speech rate"}
            />
          </label>
        </>
      )}
    </div>
  );
};

export default SignTTSControl;
