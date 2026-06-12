// Lightweight wrapper around the browser's free Web Speech Synthesis API.
// Used to read recognized sign-language gestures aloud for hearing users.

export type TTSLang = "ar" | "en";

const SIGN_SPEAK_MAP: Record<string, { ar: string; en: string }> = {
  HELLO: { ar: "مرحبا", en: "Hello" },
  "THANK YOU": { ar: "شكرا", en: "Thank you" },
  YES: { ar: "نعم", en: "Yes" },
  NO: { ar: "لا", en: "No" },
  HELP: { ar: "مساعدة", en: "Help" },
};

/** Convert a recognized sign code (e.g. "HELLO") into a spoken phrase. */
export function signToSpeakable(sign: string, lang: TTSLang = "ar"): string {
  const entry = SIGN_SPEAK_MAP[sign?.toUpperCase?.()];
  return entry ? entry[lang] : sign;
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

export interface SpeakOptions {
  voiceName?: string;
  rate?: number;
  lang?: TTSLang;
}

export function speak(text: string, opts: SpeakOptions = {}) {
  if (!ttsSupported() || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = getVoices();
  if (opts.voiceName) {
    const v = voices.find((vv) => vv.name === opts.voiceName);
    if (v) u.voice = v;
  } else if (opts.lang) {
    const v = voices.find((vv) => vv.lang?.toLowerCase().startsWith(opts.lang!));
    if (v) u.voice = v;
  }
  u.rate = opts.rate ?? 1;
  // Echo-suppression: notify the rest of the app that audio is being emitted
  // from the device speaker so SpeechRecognition can pause and not pick it up
  // as if it were the user speaking.
  u.onstart = () => window.dispatchEvent(new Event("jusoor:tts-start"));
  const done = () => window.dispatchEvent(new Event("jusoor:tts-end"));
  u.onend = done;
  u.onerror = done;
  window.speechSynthesis.speak(u);
}
