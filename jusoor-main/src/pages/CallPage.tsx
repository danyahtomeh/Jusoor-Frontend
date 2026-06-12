import { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import RemoteVideo from "@/components/RemoteVideo";
import GestureEngine from "@/components/GestureEngine";
import SpeechToText from "@/components/SpeechToText";
import STTLangPicker from "@/components/STTLangPicker";
import ChatPanel from "@/components/ChatPanel";
import { TranscriptOverlay, type TranscriptItem, detectLang } from "@/components/TranscriptOverlay";
import { Phone, PhoneOff, MicOff, Mic, MessageSquare, Copy, Check, Users, Wifi, WifiOff, AlertTriangle, Clock, Hand, Radio } from "lucide-react";
import { generateRoomId } from "@/lib/room";
import { usePeerConnection } from "@/hooks/usePeerConnection";
import { useT } from "@/lib/i18n";
// chat store no longer used here — call captions are intentionally not persisted to chat
import { setMyPresence } from "@/lib/presence";
import { toast } from "sonner";
import SignTTSControl, { useSignTTS } from "@/components/SignTTSControl";

type ConnectionStatus = "waiting" | "connecting" | "connected" | "disconnected";

const CallPage = () => {
  const { roomId: paramRoomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { lang, dir } = useT();
  const ar = lang === "ar";
  const [roomId] = useState(() => paramRoomId || generateRoomId());

  const [isInCall, setIsInCall] = useState(() => {
    // Auto-start when caller initiated a direct call to an available contact,
    // or when answering an incoming call from the modal.
    if (localStorage.getItem("echo_auto_start_call") === "1") {
      localStorage.removeItem("echo_auto_start_call");
      return true;
    }
    return false;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [sttLang, setSttLang] = useState<string>(() =>
    (typeof window !== "undefined" && localStorage.getItem("echo_stt_lang")) || (ar ? "ar-SA" : "en-US")
  );
  const [callDuration, setCallDuration] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("waiting");
  const [copied, setCopied] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const contactName = localStorage.getItem("echo_call_contact") || (ar ? "مستخدم آخر" : "Other user");

  const userType: "deaf" | "regular" = (() => {
    try {
      const p = JSON.parse(localStorage.getItem("echo_user_profile") || "{}");
      return p.userType === "regular" ? "regular" : "deaf";
    } catch { return "deaf"; }
  })();

  const signRecognitionActive = isInCall && userType === "deaf";
  const speechRecognitionActive = isInCall && userType === "regular" && !isMuted;

  // Sign→Speech: only meaningful for hearing users hearing the deaf peer's signs.
  const tts = useSignTTS();

  // Mark presence as busy while in call.
  useEffect(() => {
    setMyPresence(isInCall ? "busy" : "available");
    return () => setMyPresence("available");
  }, [isInCall]);

  const handleRemoteStream = useCallback((stream: MediaStream) => setRemoteStream(stream), []);

  const meLabel = ar ? "أنت" : "You";

  const handlePeerStatus = useCallback((s: string) => {
    if (s === "connected") setConnectionStatus("connected");
    else if (s === "connecting") setConnectionStatus("connecting");
    else if (s === "waiting") setConnectionStatus("waiting");
    else if (s === "disconnected") setConnectionStatus("disconnected");
    else if (s === "error") {
      setConnectionStatus("disconnected");
      toast.error(ar ? "فشل الاتصال بالطرف الآخر" : "Failed to connect");
    }
  }, [ar]);

  // Incoming transcript from the remote peer (their own detected speech/signs).
  const handleRemoteData = useCallback((data: any) => {
    if (!data || typeof data !== "object") return;
    if (data.kind !== "transcript") return;
    if (data.type === "sign" && userType === "regular" && !data.interim) {
      tts.speakSign(data.text);
    }
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      // Replace last interim line from same author when a newer interim/final arrives.
      if (last && last.from === "them" && last.type === data.type && last.interim) {
        const next = [...prev];
        next[next.length - 1] = {
          ...last,
          text: data.text,
          lang: data.lang,
          interim: !!data.interim,
          timestamp: Date.now(),
        };
        return next;
      }
      return [...prev, {
        type: data.type,
        text: data.text,
        lang: data.lang,
        interim: !!data.interim,
        from: "them",
        author: contactName,
        timestamp: Date.now(),
      }];
    });
  }, [contactName, tts]);

  const { disconnect: peerDisconnect, sendData } = usePeerConnection({
    roomId: isInCall ? roomId : "",
    localStream: isInCall ? localStream : null,
    onRemoteStream: handleRemoteStream,
    onStatusChange: handlePeerStatus,
    onData: handleRemoteData,
  });

  const handleGesture = useCallback((gesture: string) => {
    const lang = detectLang(gesture);
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last?.type === "sign" && last.from === "me" && last.text === gesture) return prev;
      return [...prev, { type: "sign", text: gesture, lang, from: "me", author: meLabel, timestamp: Date.now() }];
    });
    sendData({ kind: "transcript", type: "sign", text: gesture, lang, interim: false });
  }, [meLabel, sendData]);

  const handleSpeech = useCallback((text: string, isFinal: boolean) => {
    const lang = detectLang(text);
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.type === "speech" && last.from === "me" && last.interim) {
        const next = [...prev];
        next[next.length - 1] = { ...last, text, lang, interim: !isFinal, timestamp: Date.now() };
        return next;
      }
      return [...prev, { type: "speech", text, lang, interim: !isFinal, from: "me", author: meLabel, timestamp: Date.now() }];
    });
    sendData({ kind: "transcript", type: "speech", text, lang, interim: !isFinal });
  }, [meLabel, sendData]);

  useEffect(() => {
    if (!isInCall) {
      localStream?.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
      setRemoteStream(null);
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { width: 1280, height: 720, facingMode: "user" }, audio: true })
      .then((stream) => { setLocalStream(stream); setCameraError(false); })
      .catch(() => {
        setCameraError(true);
        toast.error(ar ? "لم يتم السماح بالوصول للكاميرا أو الميكروفون" : "Camera/mic permission denied");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInCall, ar]);

  useEffect(() => {
    localStream?.getAudioTracks().forEach((t) => { t.enabled = !isMuted; });
  }, [isMuted, localStream]);

  useEffect(() => {
    if (isInCall && connectionStatus === "connected") {
      setCallDuration(0);
      timerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    } else if (timerRef.current) clearInterval(timerRef.current);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isInCall, connectionStatus]);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      toast.success(ar ? "تم نسخ الكود!" : "Code copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch { toast.error(ar ? "فشل النسخ" : "Copy failed"); }
  };

  const endCall = () => {
    // Intentionally do NOT persist the last spoken/signed line into the chat thread —
    // call captions are ephemeral and would otherwise leak into the conversation history
    // (e.g. "can you hear me?" showing up as a chat message).
    localStorage.removeItem("echo_call_contact");
    peerDisconnect();
    localStream?.getTracks().forEach((t) => t.stop());
    setLocalStream(null);
    setRemoteStream(null);
    setIsInCall(false);
    setConnectionStatus("disconnected");
  };

  const statusConfig: Record<ConnectionStatus, { label: string; color: string; icon: React.ReactNode }> = {
    waiting: { label: ar ? "في انتظار الطرف الآخر..." : "Waiting for other party...", color: "text-muted-foreground", icon: <Users className="w-4 h-4" /> },
    connecting: { label: ar ? "جاري الاتصال..." : "Connecting...", color: "text-yellow-500", icon: <Wifi className="w-4 h-4 animate-pulse" /> },
    connected: { label: ar ? "متصل" : "Connected", color: "text-accent", icon: <Wifi className="w-4 h-4" /> },
    disconnected: { label: ar ? "انتهى الاتصال" : "Disconnected", color: "text-destructive", icon: <WifiOff className="w-4 h-4" /> },
  };
  const status = statusConfig[connectionStatus];
  const hasRemote = !!remoteStream;

  const selfLabel = userType === "deaf" ? (ar ? "أنت (إشارة)" : "You (Sign)") : (ar ? "أنت (صوت)" : "You (Voice)");
  const remoteLabel = contactName;

  return (
    <div className="h-dvh pt-16 flex flex-col overflow-hidden" dir={dir}>
      <h1 className="sr-only">{ar ? "مكالمة فيديو على جسور" : "Jusoor video call"}</h1>
      {/* Header */}
      <header className="px-3 sm:px-6 py-2 sm:py-3 flex justify-between items-center border-b border-border bg-card shrink-0 gap-2">
        <div className={`flex items-center gap-1.5 sm:gap-2 ${status.color} min-w-0`}>
          {isInCall && <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${connectionStatus === "connected" ? "bg-accent" : connectionStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-muted"}`} />}
          {status.icon}
          <span className="text-xs sm:text-sm font-bold truncate">{isInCall ? status.label : (ar ? "جاهز" : "Ready")}</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
          {isInCall && userType === "regular" && <STTLangPicker onChange={setSttLang} />}
          {isInCall && <SignTTSControl state={tts} />}
          <button onClick={copyCode} title={ar ? "نسخ الكود" : "Copy code"} className="px-2 sm:px-3 py-1 sm:py-1.5 bg-secondary rounded-full text-[10px] sm:text-xs font-mono text-foreground border border-border hover:bg-muted transition-colors inline-flex items-center gap-1.5">
            {copied ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3" />}
            {roomId}
          </button>
          {isInCall && connectionStatus === "connected" && (
            <div className="px-2 sm:px-3 py-1 sm:py-1.5 bg-secondary rounded-full text-[10px] sm:text-xs font-mono text-foreground border border-border inline-flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              {formatTime(callDuration)}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 min-h-0 flex flex-col">
        {!isInCall ? (
          <div className="flex-1 flex items-center justify-center p-4 overflow-y-auto">
            <div className="text-center space-y-6 max-w-md w-full animate-fade-in">
              <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-3xl bg-gradient-primary text-primary-foreground flex items-center justify-center shadow-md"><Hand className="w-12 h-12 sm:w-14 sm:h-14" /></div>
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{ar ? "ابدأ مكالمة فيديو" : "Start a video call"}</h2>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  {ar ? "شارك كود الغرفة مع الطرف الآخر للانضمام" : "Share the room code so the other party can join"}
                </p>
              </div>
              <div className="bg-secondary rounded-2xl p-4 border border-border space-y-3">
                <p className="text-xs sm:text-sm text-muted-foreground">{ar ? "كود الغرفة" : "Room code"}</p>
                <p className="text-3xl sm:text-4xl font-mono font-bold tracking-[0.25em] text-foreground" dir="ltr">{roomId}</p>
                <Button variant="outline" onClick={copyCode} className="rounded-xl gap-2 w-full">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? (ar ? "تم نسخ الكود!" : "Code copied!") : (ar ? "نسخ الكود" : "Copy code")}
                </Button>
              </div>
              {cameraError && (
                <div className="bg-destructive/10 text-destructive rounded-2xl p-3 text-sm flex items-center gap-2 justify-center">
                  <AlertTriangle className="w-5 h-5" />
                  {ar ? "لم يتم السماح بالوصول للكاميرا" : "Camera access denied"}
                </div>
              )}
              <Button
                size="lg"
                onClick={() => { setIsInCall(true); setTranscript([]); setCameraError(false); setConnectionStatus("waiting"); }}
                className="w-full h-14 text-base sm:text-lg rounded-2xl"
              >
                <Phone className="w-5 h-5 me-2" />
                {ar ? "ابدأ الجلسة" : "Start session"}
              </Button>
            </div>
          </div>
        ) : (
          /* Desktop: two videos side-by-side on top, transcript at full width below.
             Mobile: single remote video with a floating PiP + bottom transcript sheet. */
          <div className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-3 p-2 sm:p-3">
            {/* Detect only the input mode relevant to this account type. */}
            <GestureEngine onGesture={handleGesture} active={signRecognitionActive} stream={localStream} />
            <div className="hidden">
              <SpeechToText onTranscript={handleSpeech} active={speechRecognitionActive} recognitionLang={sttLang} />
            </div>

            {/* Three-column layout: remote video | local video | live translation.
                On md+ they sit side-by-side. On mobile they stack but the local user's
                video stays a floating PiP so the remote view + transcript remain
                readable without overlap. */}
            <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-3 gap-2 sm:gap-3">
              {/* Remote */}
              <div className="relative w-full rounded-2xl overflow-hidden border border-border bg-card md:min-h-0 md:h-full flex-1 min-h-0">
                <div className="absolute top-2 end-2 z-10 px-2 py-1 bg-secondary/80 backdrop-blur rounded-lg text-[10px] sm:text-xs font-bold text-foreground border border-border">
                  {remoteLabel}
                </div>
                <div className="w-full h-full flex items-center justify-center">
                  {hasRemote ? (
                    <RemoteVideo stream={remoteStream!} />
                  ) : connectionStatus === "connecting" ? (
                    <div className="text-center space-y-3 animate-pulse px-4">
                      <Users className="w-10 h-10 text-muted-foreground mx-auto" />
                      <p className="text-xs sm:text-sm text-muted-foreground">{ar ? "جاري الاتصال..." : "Connecting..."}</p>
                    </div>
                  ) : (
                    <div className="text-center space-y-2 px-4">
                      <Radio className="w-10 h-10 text-muted-foreground mx-auto animate-pulse" />
                      <p className="text-xs sm:text-sm text-muted-foreground font-bold">{ar ? "في انتظار الانضمام..." : "Waiting to join..."}</p>
                    </div>
                  )}
                </div>
                {/* Mobile-only PiP: floats on remote tile so the local user is always visible */}
                <div className="md:hidden absolute bottom-2 end-2 z-20 w-20 h-28 rounded-xl overflow-hidden border-2 border-primary shadow-lg bg-secondary">
                  {localStream ? (
                    <LocalVideo stream={localStream} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">…</div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent px-1 py-0.5 text-[9px] font-bold text-white text-center">
                    {selfLabel}
                  </div>
                </div>
              </div>

              {/* Local — desktop tile shown side-by-side with remote */}
              <div className="hidden md:block relative w-full h-full rounded-2xl overflow-hidden border-2 border-primary/30 bg-secondary">
                {localStream ? (
                  <LocalVideo stream={localStream} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-muted-foreground animate-pulse text-sm">{ar ? "جاري تشغيل الكاميرا..." : "Starting camera..."}</div>
                  </div>
                )}
                <div className="absolute top-2 start-2 z-10 px-2 py-1 bg-secondary/80 backdrop-blur rounded-lg text-xs font-bold text-foreground border border-border">
                  {selfLabel}
                </div>
              </div>

              {/* Live translation — third column on desktop, full-width sheet below on mobile */}
              <aside className="rounded-2xl border border-border bg-card/80 backdrop-blur shadow-sm p-2 sm:p-3 flex flex-col h-[30vh] md:h-full md:min-h-0 shrink-0 md:shrink overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-1 pb-1.5 mb-1 border-b border-border/60 shrink-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {ar ? "الترجمة المباشرة" : "Live translation"}
                  </div>
                  {transcript.length > 0 && (
                    <span className="text-[10px] font-bold text-accent">● {ar ? "مباشر" : "live"}</span>
                  )}
                </div>
                <div className="overflow-y-auto flex-1 -mx-1 px-1">
                  {transcript.length > 0 ? (
                    <TranscriptOverlay items={transcript} maxItems={12} />
                  ) : (
                    <div className="p-2.5 rounded-xl border border-border bg-card text-center">
                      <p className="text-xs text-muted-foreground">{ar ? "الترجمة تظهر هنا لحظياً..." : "Translation appears live..."}</p>
                    </div>
                  )}
                </div>
              </aside>
            </div>


            {/* Controls */}
            <footer className="shrink-0 flex justify-center gap-2 safe-bottom pt-1">
              <Button variant="outline" size="lg" onClick={() => setIsMuted(!isMuted)} className="h-12 sm:h-14 px-3 sm:px-5 rounded-2xl" aria-label={isMuted ? "Unmute" : "Mute"}>
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
              <Button variant="outline" size="lg" onClick={() => setShowChat(true)} className="h-12 sm:h-14 px-3 sm:px-5 rounded-2xl" aria-label="Chat">
                <MessageSquare className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="lg" onClick={copyCode} className="h-12 sm:h-14 px-3 sm:px-5 rounded-2xl" aria-label="Copy code">
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </Button>
              <Button variant="destructive" size="lg" onClick={endCall} className="h-12 sm:h-14 px-4 sm:px-6 rounded-2xl gap-2">
                <PhoneOff className="w-5 h-5" />
                <span className="hidden sm:inline">{ar ? "إنهاء" : "End"}</span>
              </Button>
            </footer>
          </div>
        )}
      </main>

      <Dialog open={showChat} onOpenChange={setShowChat}>
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-xl w-full h-[92vh] sm:h-[90vh] max-h-[100vh]">
          <ChatPanel contactId={contactName} contactName={contactName} onClose={() => setShowChat(false)} />
        </DialogContent>
      </Dialog>

      {connectionStatus === "disconnected" && !isInCall && (
        <div className="fixed inset-0 z-50 bg-background/80 flex items-center justify-center p-4">
          <div className="text-center space-y-4 p-6 bg-card rounded-3xl border border-border shadow-xl max-w-sm w-full">
            <div className="w-16 h-16 mx-auto rounded-full bg-destructive/15 text-destructive flex items-center justify-center"><PhoneOff className="w-8 h-8" /></div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{ar ? "انتهت المكالمة" : "Call ended"}</h2>
            <p className="text-sm text-muted-foreground">{ar ? "تم حفظ المحادثة" : "Conversation saved"}</p>
            <div className="flex gap-2 justify-center flex-wrap">
              <Button onClick={() => navigate("/dashboard")} className="rounded-xl">{ar ? "لوحة التحكم" : "Dashboard"}</Button>
              <Button variant="outline" onClick={() => setConnectionStatus("waiting")} className="rounded-xl">{ar ? "مكالمة جديدة" : "New call"}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function LocalVideo({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]);
  return <video ref={ref} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />;
}

export default CallPage;
