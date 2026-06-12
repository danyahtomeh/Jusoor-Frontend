import { useState, useCallback, useEffect, useRef } from "react";
import VideoFeed from "@/components/VideoFeed";
import GestureEngine from "@/components/GestureEngine";
import GestureHUD from "@/components/GestureHUD";
import SpeechToText from "@/components/SpeechToText";
import STTLangPicker from "@/components/STTLangPicker";
import { TranscriptOverlay, type TranscriptItem, detectLang } from "@/components/TranscriptOverlay";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, Trash2, AlertTriangle } from "lucide-react";
import { useT } from "@/lib/i18n";
import SEO from "@/components/SEO";
import { toast } from "sonner";
import SignTTSControl, { useSignTTS } from "@/components/SignTTSControl";


const TestPage = () => {
  const { lang, dir } = useT();
  const ar = lang === "ar";
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [currentGesture, setCurrentGesture] = useState<string | null>(null);
  const [gestureConfidence, setGestureConfidence] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [sttLang, setSttLang] = useState<string>(() =>
    (typeof window !== "undefined" && localStorage.getItem("echo_stt_lang")) || (ar ? "ar-SA" : "en-US")
  );
  const gestureTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const micStreamRef = useRef<MediaStream | null>(null);
  const tts = useSignTTS();

  const handleGesture = useCallback((gesture: string, confidence: number) => {
    setCurrentGesture(gesture);
    setGestureConfidence(confidence);
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last?.type === "sign" && last.text === gesture) return prev;
      return [...prev, { type: "sign", text: gesture, lang: detectLang(gesture), timestamp: Date.now() }];
    });
    tts.speakSign(gesture);
    if (gestureTimeoutRef.current) clearTimeout(gestureTimeoutRef.current);
    gestureTimeoutRef.current = setTimeout(() => setCurrentGesture(null), 2500);
  }, [tts]);

  const handleSpeech = useCallback((text: string, isFinal: boolean) => {
    setTranscript((prev) => {
      const lang = detectLang(text);
      const last = prev[prev.length - 1];
      if (last && last.type === "speech" && last.interim) {
        const next = [...prev];
        next[next.length - 1] = { ...last, text, lang, interim: !isFinal, timestamp: Date.now() };
        return next;
      }
      return [...prev, { type: "speech", text, lang, interim: !isFinal, timestamp: Date.now() }];
    });
  }, []);

  const enableMic = useCallback(async () => {
    setMicError(null);
    try {
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicActive(true);
    } catch {
      setMicActive(false);
      setMicError(ar ? "تم رفض الإذن للوصول إلى الميكروفون" : "Microphone permission denied");
      toast.error(ar ? "فشل تفعيل المايك" : "Failed to enable mic");
    }
  }, [ar]);

  const disableMic = useCallback(() => {
    setMicActive(false);
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
  }, []);

  useEffect(() => () => disableMic(), [disableMic]);

  const T = {
    title: ar ? "🧪 تجربة الترجمة" : "🧪 Translation playground",
    camOn: ar ? "إيقاف الكاميرا" : "Stop camera",
    camOff: ar ? "تشغيل الكاميرا" : "Start camera",
    micOn: ar ? "إيقاف المايك" : "Stop mic",
    micOff: ar ? "تشغيل المايك" : "Start mic",
    clear: ar ? "مسح" : "Clear",
    camOffMsg: ar ? "الكاميرا متوقفة" : "Camera is off",
    guide: ar ? "📖 دليل الإشارات" : "📖 Sign guide",
    transcript: ar ? "📝 الترجمة المباشرة" : "📝 Live translation",
    empty: ar ? "اعرض إشارات للكاميرا أو تكلّم — النتيجة تظهر هنا فوراً مع الكلمات والإشارات" : "Sign at the camera or speak — words + sign glyphs appear here instantly",
  };

  const guide = ar ? [
    "👋 كف مفتوح = مرحبا",
    "👍 إبهام لأعلى = نعم",
    "✊ قبضة = لا",
    "🙏 سلام = شكراً",
    "☝️ إشارة لأعلى = مساعدة",
  ] : [
    "👋 Open palm = Hello",
    "👍 Thumb up = Yes",
    "✊ Fist = No",
    "🙏 Prayer = Thanks",
    "☝️ Point up = Help",
  ];

  return (
    <div className="min-h-dvh pt-16 flex flex-col" dir={dir}>
      <SEO
        title="تجربة الترجمة — جسور"
        description="جرّب التعرف على لغة الإشارة والكلام الفوري على منصة جسور دون الحاجة لإنشاء حساب."
        path="/test"
      />
      <div className="px-3 sm:px-6 py-3 border-b border-border bg-card flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse shrink-0" />
          <h1 className="text-sm sm:text-base font-bold text-foreground truncate">{T.title}</h1>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">

          <SignTTSControl state={tts} />
          <STTLangPicker onChange={setSttLang} />
          {/* Inverted state colors: OFF = primary (blue), ON = outline */}
          <Button variant={cameraActive ? "outline" : "default"} size="sm" onClick={() => setCameraActive(!cameraActive)} className="h-10 rounded-xl gap-1.5">
            {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
            <span className="hidden sm:inline">{cameraActive ? T.camOn : T.camOff}</span>
          </Button>
          <Button variant={micActive ? "outline" : "default"} size="sm" onClick={micActive ? disableMic : enableMic} className="h-10 rounded-xl gap-1.5">
            {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span className="hidden sm:inline">{micActive ? T.micOn : T.micOff}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setTranscript([])} className="h-10 rounded-xl gap-1.5" aria-label={T.clear}>
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">{T.clear}</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 p-3 sm:p-6 flex flex-col gap-3 sm:gap-4">
        {/* Camera + Live translation side-by-side starting at md so a tablet still
            shows both panels without one covering the other. On phones they stack
            vertically with bounded heights so the user's camera is always visible. */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch">
          {/* Camera */}
          <div className="md:col-span-1 lg:col-span-2 relative rounded-2xl overflow-hidden border-2 border-primary/30 bg-secondary shadow-lg h-[42vh] min-h-[240px] md:h-[58vh]">
            {cameraActive ? (
              <>
                <VideoFeed className="w-full h-full" label={ar ? "الكاميرا" : "Camera"} mirrored />
                <GestureEngine onGesture={handleGesture} active={cameraActive} />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
                  <GestureHUD gesture={currentGesture} confidence={gestureConfidence} />
                </div>
                {/* Compact sign guide — sits on the top edge and won't cover the user's face */}
                <details className="absolute top-2 start-2 z-10 bg-card/90 border border-border rounded-xl shadow-sm max-w-[55%] text-[11px]">
                  <summary className="cursor-pointer px-2.5 py-1.5 font-bold text-foreground select-none">{T.guide}</summary>
                  <div className="px-2.5 pb-2 space-y-0.5 text-muted-foreground">
                    {guide.map((g) => <div key={g}>{g}</div>)}
                  </div>
                </details>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center space-y-3">
                  <Camera className="w-12 h-12 mx-auto text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">{T.camOffMsg}</p>
                </div>
              </div>
            )}
          </div>

          {/* Live translation — next to the camera so both are visible at once */}
          <aside className="rounded-2xl border border-border bg-card shadow-sm p-3 flex flex-col h-[34vh] min-h-[220px] md:h-[58vh]">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-border/60">
              <h2 className="text-xs font-bold text-foreground">{T.transcript}</h2>
              {transcript.length > 0 && (
                <span className="text-[10px] font-bold text-accent">● {ar ? "مباشر" : "live"}</span>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1">
              {transcript.length > 0 ? (
                <TranscriptOverlay items={transcript} maxItems={20} />
              ) : (
                <div className="h-full flex items-center justify-center text-center">
                  <p className="text-sm text-muted-foreground leading-relaxed">{T.empty}</p>
                </div>
              )}
            </div>
          </aside>
        </div>


        {micError && (
          <div className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> {micError}
          </div>
        )}

        {/* Hidden mic engine — controlled from the toolbar button up top */}
        {micActive && (
          <div className="hidden">
            <SpeechToText onTranscript={handleSpeech} active={micActive} recognitionLang={sttLang} />
          </div>
        )}
      </div>
    </div>
  );
};

export default TestPage;
