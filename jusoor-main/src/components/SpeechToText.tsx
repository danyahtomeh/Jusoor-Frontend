import { useEffect, useRef, useState, useCallback } from "react";

interface SpeechToTextProps {
  /** Called for every recognition update. `isFinal=false` means an interim (live) result. */
  onTranscript: (text: string, isFinal: boolean, detectedLang?: string) => void;
  active?: boolean;
  /** Explicit BCP-47 speech recognition language. Falls back to the user's saved
   *  preference (`echo_stt_lang`) and finally to `ar-SA`. Decoupled from UI language. */
  recognitionLang?: string;
}

/** Best-effort script hint for downstream rendering only. We deliberately do NOT
 *  use it to flip the recognition language: the Web Speech engine transliterates
 *  foreign speech into the active language's script (e.g. en-US returns
 *  "Marhaba" for Arabic speech, never Arabic letters), so any auto-rotation
 *  would get stuck on the wrong language. The user picks STT language explicitly. */
function detectScript(text: string): "ar" | "en" | null {
  if (!text) return null;
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const lat = (text.match(/[A-Za-z]/g) || []).length;
  if (ar === 0 && lat === 0) return null;
  return ar >= lat ? "ar" : "en";
}

/**
 * SpeechToText — Web Speech API wrapper.
 * Speech language is whatever the user picked via the STT language picker —
 * completely independent of the UI language. We re-create the recognizer
 * whenever `recognitionLang` changes so the change takes effect immediately.
 */
const SpeechToText = ({ onTranscript, active = true, recognitionLang }: SpeechToTextProps) => {
  const ttsPausedRef = useRef(false);
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const activeRef = useRef(active);
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const effectiveLang =
    recognitionLang ||
    (typeof window !== "undefined" && localStorage.getItem("echo_stt_lang")) ||
    "ar-SA";

  useEffect(() => { activeRef.current = active; }, [active]);

  const stopListening = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = undefined;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = effectiveLang;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const last = event.results[event.results.length - 1];
      const text = last[0].transcript as string;
      const isFinal = !!last.isFinal;
      const script = detectScript(text);
      const detected = script === "ar" ? "ar-SA" : script === "en" ? "en-US" : effectiveLang;
      onTranscript(text, isFinal, detected);
    };

    recognition.onerror = (event: any) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        console.error("Speech recognition error:", event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (activeRef.current) {
        restartTimeoutRef.current = setTimeout(() => {
          if (activeRef.current) startListening();
        }, 150);
      }
    };

    recognitionRef.current = recognition;
    try { recognition.start(); } catch (e) { console.error("Failed to start STT:", e); }
  }, [onTranscript, effectiveLang]);

  useEffect(() => {
    if (active) startListening();
    else stopListening();
    return () => { stopListening(); };
  }, [active, effectiveLang, startListening, stopListening]);

  useEffect(() => {
    const onTtsStart = () => {
      ttsPausedRef.current = true;
      if (recognitionRef.current) { try { recognitionRef.current.abort(); } catch {} }
    };
    const onTtsEnd = () => {
      ttsPausedRef.current = false;
      if (activeRef.current) {
        setTimeout(() => { if (activeRef.current && !ttsPausedRef.current) startListening(); }, 250);
      }
    };
    window.addEventListener("jusoor:tts-start", onTtsStart);
    window.addEventListener("jusoor:tts-end", onTtsEnd);
    return () => {
      window.removeEventListener("jusoor:tts-start", onTtsStart);
      window.removeEventListener("jusoor:tts-end", onTtsEnd);
    };
  }, [startListening]);

  if (!isSupported) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-destructive" />
        <span className="text-xs text-muted-foreground">Speech API not supported</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2.5 h-2.5 rounded-full transition-echo ${
          isListening ? "bg-accent animate-pulse-glow" : "bg-muted-foreground/30"
        }`}
      />
      <span className="text-xs text-muted-foreground">
        {isListening ? `Listening (${effectiveLang})…` : active ? "Starting..." : "Mic inactive"}
      </span>
    </div>
  );
};

export default SpeechToText;
export { detectScript };
